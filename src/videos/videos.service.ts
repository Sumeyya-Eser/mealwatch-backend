import { Injectable } from "@nestjs/common";
import { SearchVideosDto } from "./dto/search.dto";
import { YoutubeService } from "./youtube.service";
import { RedisService } from "../common/redis/redis.service";
import dayjs from "dayjs";
import { fitsMinuteRange, iso8601ToSeconds, scoreVideo } from "./scoring";

@Injectable()
export class VideosService {
  constructor(
    private readonly yt: YoutubeService,
    private readonly redis: RedisService
  ) {}

  private durationBucket(maxMinutes: number): "short" | "medium" | "long" {
    if (maxMinutes <= 4) return "short";
    if (maxMinutes <= 20) return "medium";
    return "long";
  }

  private cacheKey(dto: SearchVideosDto) {
    const q = (dto.topics || []).join(",");
    const d = this.durationBucket(dto.minutes);
    const lang = dto.lang || "tr";
    const region = dto.region || "TR";
    return `Y:${q}:${d}:${lang}:${region}`;
  }

  async search(dto: SearchVideosDto) {
    const key = this.cacheKey(dto);
    const ttl = parseInt(process.env.CACHE_TTL_SECONDS || "21600", 10);
    const cached = await this.redis.get<any[]>(key);
    if (cached) return cached;

    const q = dto.topics?.length ? dto.topics.join(" | ") : "popular";
    const videoDuration = this.durationBucket(dto.minutes);
    const searchResp = await this.yt.searchVideos({
      q,
      videoDuration,
      relevanceLanguage: dto.lang,
      regionCode: dto.region,
      publishedAfter: dayjs().subtract(3, "year").toISOString(),
      maxResults: 40,
    });

    const ids = (searchResp.data.items || [])
      .map((i) => i.id?.videoId)
      .filter(Boolean) as string[];

    if (!ids.length) return [];

    const details = await this.yt.getVideoDetails(ids);
    const items = (details.data.items || [])
      .map((v) => {
        const durationISO = v.contentDetails?.duration || "PT0M";
        const seconds = iso8601ToSeconds(durationISO);
        return {
          id: v.id!,
          title: v.snippet?.title || "",
          channel: v.snippet?.channelTitle || "",
          description: v.snippet?.description || "",
          thumb:
            v.snippet?.thumbnails?.medium?.url ||
            v.snippet?.thumbnails?.default?.url,
          durationISO,
          seconds,
          views: Number(v.statistics?.viewCount || 0),
          likes: Number(v.statistics?.likeCount || 0),
          publishedAt: v.snippet?.publishedAt || null,
          score: scoreVideo(v),
        };
      })
      .filter((v) => fitsMinuteRange(v.durationISO, dto.minutes))
      .sort((a, b) => b.score - a.score)
      .slice(0, 20);

    await this.redis.set(key, items, ttl);
    return items;
  }
}
