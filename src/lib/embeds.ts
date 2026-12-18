import type { VideoPlatform } from "./types";

/**
 * Normalises external video links (YouTube, Facebook, Instagram, TikTok) into
 * privacy-respecting embeddable URLs. The site never hosts large video files.
 */
export interface EmbedInfo {
  platform: VideoPlatform;
  embedUrl: string | null;
  thumbnail: string | null;
  vertical: boolean;
  watchUrl: string;
}

export function detectPlatform(url: string): VideoPlatform {
  const u = url.toLowerCase();
  if (/youtube\.com|youtu\.be/.test(u)) return "youtube";
  if (/facebook\.com|fb\.watch/.test(u)) return "facebook";
  if (/instagram\.com/.test(u)) return "instagram";
  if (/tiktok\.com/.test(u)) return "tiktok";
  return "other";
}

export function youtubeId(url: string): string | null {
  const patterns = [
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)([A-Za-z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

export function getEmbed(url: string, opts: { autoplay?: boolean; muted?: boolean; loop?: boolean } = {}): EmbedInfo {
  const platform = detectPlatform(url);
  const base: EmbedInfo = { platform, embedUrl: null, thumbnail: null, vertical: false, watchUrl: url };
  if (!url) return base;
  try {
    if (platform === "youtube") {
      const id = youtubeId(url);
      if (!id) return base;
      const params = new URLSearchParams({ rel: "0", modestbranding: "1", playsinline: "1" });
      if (opts.autoplay) params.set("autoplay", "1");
      if (opts.muted) params.set("mute", "1");
      if (opts.loop) {
        params.set("loop", "1");
        params.set("playlist", id);
        params.set("controls", "0");
      }
      return {
        ...base,
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`,
        thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        vertical: /\/shorts\//.test(url),
      };
    }
    if (platform === "facebook") {
      const vertical = /\/reel\//.test(url);
      return {
        ...base,
        vertical,
        embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false${opts.autoplay ? "&autoplay=true" : ""}`,
      };
    }
    if (platform === "instagram") {
      const m = url.match(/instagram\.com\/(?:[^/]+\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);
      if (!m) return base;
      const kind = m[1] === "reels" ? "reel" : m[1];
      return { ...base, vertical: kind === "reel", embedUrl: `https://www.instagram.com/${kind}/${m[2]}/embed` };
    }
    if (platform === "tiktok") {
      const m = url.match(/\/video\/(\d+)/);
      if (!m) return base;
      return { ...base, vertical: true, embedUrl: `https://www.tiktok.com/embed/v2/${m[1]}` };
    }
  } catch {
    return base;
  }
  return base;
}

export const PLATFORM_LABELS: Record<VideoPlatform, string> = {
  youtube: "YouTube",
  facebook: "Facebook",
  instagram: "Instagram",
  tiktok: "TikTok",
  other: "External link",
};
