import { parseSocialLink } from "./social-embed";
import {
  basePreview,
  parseInstagramEmbedHtml,
  parseOEmbed,
  type SocialPreview,
} from "./social-preview";

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const CRAWLER_UA = "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)";

async function fetchWithTimeout(url: string, init: RequestInit = {}, ms = 9000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

/**
 * Looks up a public TikTok, Instagram or YouTube post so the admin panel can
 * fill in its title, creator and cover. Always resolves to the basic link
 * details when the platform can't be reached, so adding the link still works.
 */
export async function lookupSocialPreview(rawUrl: string): Promise<SocialPreview | null> {
  const embed = parseSocialLink(rawUrl);
  if (!embed) return null;
  const fallback = basePreview(embed);

  try {
    if (embed.platform === "tiktok") {
      const response = await fetchWithTimeout(
        `https://www.tiktok.com/oembed?url=${encodeURIComponent(rawUrl)}`,
        { headers: { Accept: "application/json", "User-Agent": BROWSER_UA } },
      );
      if (!response.ok) return fallback;
      return parseOEmbed(rawUrl, await readJson(response)) ?? fallback;
    }

    if (embed.platform === "instagram") {
      const response = await fetchWithTimeout(
        `https://www.instagram.com/api/v1/oembed/?url=${encodeURIComponent(rawUrl)}`,
        { headers: { Accept: "application/json", "User-Agent": BROWSER_UA } },
      );
      if (response.ok) {
        const preview = parseOEmbed(rawUrl, await readJson(response));
        if (preview && (preview.title || preview.thumbnail)) return preview;
      }
      // Public embed page: exposes the cover and caption to link-preview crawlers.
      const pageUrl = embed.embedUrl ? `${embed.embedUrl}captioned/` : rawUrl;
      const page = await fetchWithTimeout(pageUrl, { headers: { "User-Agent": CRAWLER_UA } });
      if (!page.ok) return fallback;
      return parseInstagramEmbedHtml(rawUrl, await page.text()) ?? fallback;
    }

    const response = await fetchWithTimeout(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(rawUrl)}&format=json`,
      { headers: { Accept: "application/json", "User-Agent": BROWSER_UA } },
    );
    if (!response.ok) return fallback;
    return parseOEmbed(rawUrl, await readJson(response)) ?? fallback;
  } catch {
    return fallback;
  }
}
