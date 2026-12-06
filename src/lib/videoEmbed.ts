import { VideoOrientation, VideoPlatform } from "@/types/artist";

export interface ParsedEmbed {
  embedUrl: string | null;
  detectedPlatform: VideoPlatform | null;
  detectedOrientation: VideoOrientation;
}

export function detectVideoMeta(rawUrl: string): {
  platform: VideoPlatform | null;
  orientation: VideoOrientation;
} {
  const url = (rawUrl || "").trim();
  const lower = url.toLowerCase();

  if (lower.includes("youtube.com") || lower.includes("youtu.be")) {
    const isShort = lower.includes("/shorts/");
    return {
      platform: "youtube",
      orientation: isShort ? "portrait" : "landscape",
    };
  }

  if (lower.includes("tiktok.com")) {
    return {
      platform: "tiktok",
      orientation: "portrait",
    };
  }

  if (lower.includes("facebook.com") || lower.includes("fb.watch")) {
    const isReel = lower.includes("/reel/") || lower.includes("/share/r/");
    return {
      platform: "facebook",
      orientation: isReel ? "portrait" : "landscape",
    };
  }

  return { platform: null, orientation: "landscape" };
}

export function extractYouTubeId(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl.trim());
    const host = u.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = u.pathname.split("/").filter(Boolean)[0];
      return id || null;
    }

    if (host.includes("youtube.com") || host.includes("youtube-nocookie.com")) {
      const v = u.searchParams.get("v");
      if (v) return v;

      const parts = u.pathname.split("/").filter(Boolean);
      if (
        parts.length >= 2 &&
        ["embed", "shorts", "live", "v"].includes(parts[0])
      ) {
        return parts[1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function extractTikTokId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  const match =
    trimmed.match(/tiktok\.com\/.*\/video\/(\d+)/i) ||
    trimmed.match(/tiktok\.com\/embed\/(?:v\d+\/)?(\d+)/i) ||
    trimmed.match(/tiktok\.com\/.*\/photo\/(\d+)/i);
  return match ? match[1] : null;
}

export function getVideoEmbedUrl(
  rawUrl: string,
  platform: VideoPlatform
): string | null {
  const url = (rawUrl || "").trim();
  if (!url) return null;

  if (platform === "youtube") {
    const id = extractYouTubeId(url);
    return id ? `https://www.youtube.com/embed/${id}?rel=0` : null;
  }

  if (platform === "tiktok") {
    const id = extractTikTokId(url);
    return id ? `https://www.tiktok.com/embed/v2/${id}` : null;
  }

  if (platform === "facebook") {
    if (url.includes("facebook.com/plugins/video.php")) {
      return url;
    }
    if (url.startsWith("http://") || url.startsWith("https://")) {
      return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
        url
      )}&show_text=false&t=0`;
    }
    return null;
  }

  return null;
}

