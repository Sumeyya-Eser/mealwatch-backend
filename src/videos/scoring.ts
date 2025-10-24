import dayjs from "dayjs";

export function iso8601ToSeconds(iso: string): number {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 0;
  const h = parseInt(m[1] || "0", 10);
  const mn = parseInt(m[2] || "0", 10);
  const s = parseInt(m[3] || "0", 10);
  return h * 3600 + mn * 60 + s;
}

export function fitsMinuteRange(iso: string, maxMinutes: number): boolean {
  const secs = iso8601ToSeconds(iso);
  const mins = secs / 60;
  if (maxMinutes >= 999) return mins >= 40;
  if (maxMinutes <= 10) return mins >= 5 && mins <= 10;
  if (maxMinutes <= 20) return mins > 10 && mins <= 20;
  if (maxMinutes <= 40) return mins > 20 && mins <= 40;
  return true;
}

export function scoreVideo(v: any): number {
  const views = Number(v.statistics?.viewCount || 0);
  const likes = Number(v.statistics?.likeCount || 0);
  const likeRatio = likes > 0 ? likes / (likes + 1) : 0.3;
  const published = v.snippet?.publishedAt
    ? dayjs(v.snippet.publishedAt)
    : dayjs().subtract(10, "year");
  const ageDays = Math.max(1, dayjs().diff(published, "day"));
  const freshness = 1 / Math.log10(ageDays + 10);
  const viewScore = Math.log10(views + 10);
  return viewScore * 0.6 + likeRatio * 1.2 + freshness * 1.4;
}
