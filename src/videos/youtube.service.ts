import { Injectable } from "@nestjs/common";
import { google, youtube_v3 } from "googleapis";

@Injectable()
export class YoutubeService {
  private yt: youtube_v3.Youtube;

  constructor() {
    const apiKey = process.env.YOUTUBE_API_KEY;
    console.log(
      "YOUTUBE_API_KEY loaded:",
      process.env.YOUTUBE_API_KEY?.slice(0, 6) + "******"
    );

    if (!apiKey) {
      console.warn("⚠️ YOUTUBE_API_KEY is not set. Requests will fail.");
    }
    this.yt = google.youtube({ version: "v3", auth: apiKey });
  }

  async searchVideos(params: {
    q: string;
    videoDuration: "short" | "medium" | "long";
    relevanceLanguage?: string;
    regionCode?: string;
    publishedAfter?: string;
    maxResults?: number;
  }) {
    return this.yt.search.list({
      part: ["snippet"],
      q: params.q,
      type: ["video"],
      maxResults: params.maxResults ?? 30,
      videoDuration: params.videoDuration,
      relevanceLanguage: params.relevanceLanguage,
      regionCode: params.regionCode,
      publishedAfter: params.publishedAfter,
      safeSearch: "moderate",
    });
  }

  async getVideoDetails(ids: string[]) {
    return this.yt.videos.list({
      part: ["contentDetails", "statistics", "snippet"],
      id: ids,
      maxResults: ids.length,
    });
  }
}
