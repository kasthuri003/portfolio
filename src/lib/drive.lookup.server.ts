import { parseDriveLink, parseDrivePage, type DriveFileInfo } from "./drive";

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

async function fetchWithTimeout(url: string, init: RequestInit = {}, ms = 9000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Looks up the name and type of a public Google Drive file so the admin panel can
 * add it as an image or a video. Returns null when the page can't be read (private
 * file, folder, network error); the caller still adds the link as a video fallback.
 */
export async function lookupDrivePreview(rawUrl: string): Promise<DriveFileInfo | null> {
  const link = parseDriveLink(rawUrl);
  if (!link || link.folder) return null;
  try {
    const response = await fetchWithTimeout(
      `https://drive.google.com/file/d/${encodeURIComponent(link.id)}/view`,
      { headers: { Accept: "text/html", "User-Agent": BROWSER_UA }, redirect: "follow" },
    );
    if (!response.ok) return null;
    return parseDrivePage(rawUrl, await response.text());
  } catch {
    return null;
  }
}
