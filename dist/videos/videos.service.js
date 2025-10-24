"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VideosService = void 0;
const common_1 = require("@nestjs/common");
const youtube_service_1 = require("./youtube.service");
const redis_service_1 = require("../common/redis/redis.service");
const dayjs_1 = __importDefault(require("dayjs"));
const scoring_1 = require("./scoring");
let VideosService = class VideosService {
    constructor(yt, redis) {
        this.yt = yt;
        this.redis = redis;
    }
    durationBucket(maxMinutes) {
        if (maxMinutes <= 4)
            return 'short';
        if (maxMinutes <= 20)
            return 'medium';
        return 'long';
    }
    cacheKey(dto) {
        const q = (dto.topics || []).join(',');
        const d = this.durationBucket(dto.minutes);
        const lang = dto.lang || 'tr';
        const region = dto.region || 'TR';
        return `Y:${q}:${d}:${lang}:${region}`;
    }
    async search(dto) {
        var _a;
        const key = this.cacheKey(dto);
        const ttl = parseInt(process.env.CACHE_TTL_SECONDS || '21600', 10);
        const cached = await this.redis.get(key);
        if (cached)
            return cached;
        const q = (((_a = dto.topics) === null || _a === void 0 ? void 0 : _a.length) ? dto.topics.join(' | ') : 'popular');
        const videoDuration = this.durationBucket(dto.minutes);
        const searchResp = await this.yt.searchVideos({
            q,
            videoDuration,
            relevanceLanguage: dto.lang,
            regionCode: dto.region,
            publishedAfter: (0, dayjs_1.default)().subtract(3, 'year').toISOString(),
            maxResults: 40,
        });
        const ids = (searchResp.data.items || [])
            .map(i => { var _a; return (_a = i.id) === null || _a === void 0 ? void 0 : _a.videoId; })
            .filter(Boolean);
        if (!ids.length)
            return [];
        const details = await this.yt.getVideoDetails(ids);
        const items = (details.data.items || []).map(v => {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o;
            const durationISO = ((_a = v.contentDetails) === null || _a === void 0 ? void 0 : _a.duration) || 'PT0M';
            const seconds = (0, scoring_1.iso8601ToSeconds)(durationISO);
            return {
                id: v.id,
                title: ((_b = v.snippet) === null || _b === void 0 ? void 0 : _b.title) || '',
                channel: ((_c = v.snippet) === null || _c === void 0 ? void 0 : _c.channelTitle) || '',
                description: ((_d = v.snippet) === null || _d === void 0 ? void 0 : _d.description) || '',
                thumb: ((_g = (_f = (_e = v.snippet) === null || _e === void 0 ? void 0 : _e.thumbnails) === null || _f === void 0 ? void 0 : _f.medium) === null || _g === void 0 ? void 0 : _g.url) || ((_k = (_j = (_h = v.snippet) === null || _h === void 0 ? void 0 : _h.thumbnails) === null || _j === void 0 ? void 0 : _j.default) === null || _k === void 0 ? void 0 : _k.url),
                durationISO,
                seconds,
                views: Number(((_l = v.statistics) === null || _l === void 0 ? void 0 : _l.viewCount) || 0),
                likes: Number(((_m = v.statistics) === null || _m === void 0 ? void 0 : _m.likeCount) || 0),
                publishedAt: ((_o = v.snippet) === null || _o === void 0 ? void 0 : _o.publishedAt) || null,
                score: (0, scoring_1.scoreVideo)(v),
            };
        })
            .filter(v => (0, scoring_1.fitsMinuteRange)(v.durationISO, dto.minutes))
            .sort((a, b) => b.score - a.score)
            .slice(0, 20);
        await this.redis.set(key, items, ttl);
        return items;
    }
};
exports.VideosService = VideosService;
exports.VideosService = VideosService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [youtube_service_1.YoutubeService,
        redis_service_1.RedisService])
], VideosService);
//# sourceMappingURL=videos.service.js.map