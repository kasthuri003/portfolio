import { parseSocialLink, tiktokPlayerUrl, type SocialEmbed } from "./social-embed";

/** What the admin panel and work cards know about a pasted TikTok / Instagram / YouTube link. */
export interface SocialPreview {
  platform: SocialEmbed["platform"];
  label: string;
  /** TikTok video id when known (short share links are resolved to one). */
  id: string | null;
  title: string | null;
  author: string | null;
  authorUrl: string | null;
  thumbnail: string | null;
  /** Player URL for an iframe. null when a short TikTok link couldn't be resolved. */
  embedUrl: string | null;
  aspect: SocialEmbed["aspect"];
}

const clean = (value: unknown): string | null => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

export function basePreview(embed: SocialEmbed): SocialPreview {
  return {
    platform: embed.platform,
    label: embed.label,
    id: null,
    title: null,
    author: null,
    authorUrl: null,
    thumbnail: null,
    embedUrl: embed.embedUrl,
    aspect: embed.aspect,
  };
}

/**
 * Reads the oEmbed response formats used by TikTok, Instagram and YouTube.
 * Returns null when the value isn't an object or the link isn't a supported social link.
 */
export function parseOEmbed(url: string, json: unknown): SocialPreview | null {
  const embed = parseSocialLink(url);
  if (!embed) return null;
  if (!json || typeof json !== "object" || Array.isArray(json)) return null;
  const data = json as Record<string, unknown>;

  const tiktokId = clean(data["embed_product_id"]);
  const id = embed.platform === "tiktok" && tiktokId && /^\d+$/.test(tiktokId) ? tiktokId : null;

  return {
    ...basePreview(embed),
    id,
    title: clean(data["title"]),
    author: clean(data["author_name"]),
    authorUrl: clean(data["author_url"]),
    thumbnail: clean(data["thumbnail_url"]),
    embedUrl: embed.embedUrl ?? (embed.platform === "tiktok" && id ? tiktokPlayerUrl(id) : null),
  };
}

/**
 * Fallback for Instagram when its oEmbed endpoint is unavailable: the public embed page
 * embeds the post's cover image and caption in escaped JSON for link previews.
 */
export function parseInstagramEmbedHtml(url: string, html: string): SocialPreview | null {
  const embed = parseSocialLink(url);
  if (!embed || embed.platform !== "instagram") return null;

  // The page carries several layers of JSON escaping (\" and \\\/ and \\u0026).
  const normalized = html
    .replace(/\\u0026/gi, "&")
    .replace(/\\u00253D/gi, "=")
    .replace(/\\+/g, "");

  const thumbnail =
    /"display_url":"(https:[^"]+)"/.exec(normalized)?.[1] ??
    /"thumbnail_url":"(https:[^"]+)"/.exec(normalized)?.[1] ??
    null;
  const titleMatch =
    /"edge_media_to_caption":\{"edges":\[\{"node":\{"text":"([\s\S]*?)"\}\}\]\}/.exec(normalized);
  const title = titleMatch?.[1] ? titleMatch[1].replace(/\\n/g, "\n").trim() || null : null;
  const author =
    /"owner":\{"username":"([^"]+)"/.exec(normalized)?.[1] ??
    /"username":"([^"]+)"/.exec(normalized)?.[1] ??
    null;

  if (!thumbnail && !title && !author) return null;
  return {
    ...basePreview(embed),
    title,
    author,
    thumbnail,
  };
}
