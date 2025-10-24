"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.iso8601ToSeconds = iso8601ToSeconds;
exports.fitsMinuteRange = fitsMinuteRange;
exports.scoreVideo = scoreVideo;
const dayjs_1 = __importDefault(require("dayjs"));
function iso8601ToSeconds(iso) {
    const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!m)
        return 0;
    const h = parseInt(m[1] || '0', 10);
    const mn = parseInt(m[2] || '0', 10);
    const s = parseInt(m[3] || '0', 10);
    return h * 3600 + mn * 60 + s;
}
function fitsMinuteRange(iso, maxMinutes) {
    const secs = iso8601ToSeconds(iso);
    const mins = secs / 60;
    if (maxMinutes >= 999)
        return mins >= 40;
    if (maxMinutes <= 10)
        return mins >= 5 && mins <= 10;
    if (maxMinutes <= 20)
        return mins > 10 && mins <= 20;
    if (maxMinutes <= 40)
        return mins > 20 && mins <= 40;
    return true;
}
function scoreVideo(v) {
    var _a, _b, _c;
    const views = Number(((_a = v.statistics) === null || _a === void 0 ? void 0 : _a.viewCount) || 0);
    const likes = Number(((_b = v.statistics) === null || _b === void 0 ? void 0 : _b.likeCount) || 0);
    const likeRatio = likes > 0 ? likes / (likes + 1) : 0.3;
    const published = ((_c = v.snippet) === null || _c === void 0 ? void 0 : _c.publishedAt) ? (0, dayjs_1.default)(v.snippet.publishedAt) : (0, dayjs_1.default)().subtract(10, 'year');
    const ageDays = Math.max(1, (0, dayjs_1.default)().diff(published, 'day'));
    const freshness = 1 / Math.log10(ageDays + 10);
    const viewScore = Math.log10(views + 10);
    return viewScore * 0.6 + likeRatio * 1.2 + freshness * 1.4;
}
//# sourceMappingURL=scoring.js.map