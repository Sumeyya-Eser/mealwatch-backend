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
Object.defineProperty(exports, "__esModule", { value: true });
exports.YoutubeService = void 0;
const common_1 = require("@nestjs/common");
const googleapis_1 = require("googleapis");
let YoutubeService = class YoutubeService {
    constructor() {
        var _a;
        const apiKey = process.env.YOUTUBE_API_KEY;
        console.log("YOUTUBE_API_KEY loaded:", ((_a = process.env.YOUTUBE_API_KEY) === null || _a === void 0 ? void 0 : _a.slice(0, 6)) + "******");
        if (!apiKey) {
            console.warn("⚠️ YOUTUBE_API_KEY is not set. Requests will fail.");
        }
        this.yt = googleapis_1.google.youtube({ version: "v3", auth: apiKey });
    }
    async searchVideos(params) {
        var _a;
        return this.yt.search.list({
            part: ["snippet"],
            q: params.q,
            type: ["video"],
            maxResults: (_a = params.maxResults) !== null && _a !== void 0 ? _a : 30,
            videoDuration: params.videoDuration,
            relevanceLanguage: params.relevanceLanguage,
            regionCode: params.regionCode,
            publishedAfter: params.publishedAfter,
            safeSearch: "moderate",
        });
    }
    async getVideoDetails(ids) {
        return this.yt.videos.list({
            part: ["contentDetails", "statistics", "snippet"],
            id: ids,
            maxResults: ids.length,
        });
    }
};
exports.YoutubeService = YoutubeService;
exports.YoutubeService = YoutubeService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], YoutubeService);
//# sourceMappingURL=youtube.service.js.map