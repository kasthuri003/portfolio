export type SocialPlatform = "tiktok" | "instagram" | "youtube";

export interface SocialEmbed {
  platform: SocialPlatform;
  label: string;
  /** Player URL for an iframe. null for a short TikTok share link that must be looked up first. */
  embedUrl: string | null;
  aspect: "portrait" | "landscape";
}

export function tiktokPlayerUrl(id: string) {
  return `https://www.tiktok.com/player/v1/${id}?music_info=1&description=1`;
}

/** Turns a pasted TikTok, Instagram or YouTube link into something the site can embed. */
export function parseSocialLink(raw: string): SocialEmbed | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase().replace(/^(www|m)\./, "");
  const path = url.pathname;

  if (host === "tiktok.com" || host.endsWith(".tiktok.com")) {
    const id = /\/(?:video|photo|embed\/v2|embed|player\/v1)\/(\d+)/.exec(path)?.[1];
    return {
      platform: "tiktok",
      label: "TikTok",
      embedUrl: id ? tiktokPlayerUrl(id) : null,
      aspect: "portrait",
    };
  }

  if (host === "instagram.com" || host === "instagr.am") {
    const match = /^\/(?:[^/]+\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/.exec(path);
    const kind = match?.[1];
    const code = match?.[2];
    if (!kind || !code) return null;
    return {
      platform: "instagram",
      label: "Instagram",
      embedUrl: `https://www.instagram.com/${kind === "p" ? "p" : "reel"}/${code}/embed/`,
      aspect: "portrait",
    };
  }

  if (host === "youtu.be" || host === "youtube.com" || host === "youtube-nocookie.com") {
    const short = /^\/shorts\/([A-Za-z0-9_-]+)/.exec(path)?.[1];
    const id =
      short ??
      (host === "youtu.be"
        ? /^\/([A-Za-z0-9_-]+)/.exec(path)?.[1]
        : (url.searchParams.get("v") ?? /^\/embed\/([A-Za-z0-9_-]+)/.exec(path)?.[1]));
    if (!id) return null;
    return {
      platform: "youtube",
      label: "YouTube",
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
      aspect: short ? "portrait" : "landscape",
    };
  }

  return null;
}
