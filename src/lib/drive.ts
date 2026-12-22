/** Helpers for adding Google Drive files as portfolio media. Browser and server safe. */

/** Media fields Google Drive links can be converted for (PDFs use the download address). */
export type DriveMediaKind = "image" | "video" | "pdf";
export type DriveFileKind = "image" | "video" | "other";

export interface DriveLink {
  id: string;
  folder: boolean;
}

export interface DriveFileInfo {
  id: string;
  title: string | null;
  mimeType: string | null;
  kind: DriveFileKind;
}

const DRIVE_ID = /^[A-Za-z0-9_-]{10,}$/;
const DRIVE_HOSTS = new Set(["drive.google.com", "drive.usercontent.google.com"]);

/**
 * Reads a Google Drive file link:
 * `drive.google.com/file/d/ID/view`, `open?id=ID`, `uc?id=ID`, `thumbnail?id=ID`, `usercontent...download?id=ID`.
 * Returns `{ folder: true }` for folder links so the caller can explain that only single files work.
 */
export function parseDriveLink(raw: string): DriveLink | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase();
  if (!DRIVE_HOSTS.has(host)) return null;
  const path = url.pathname;

  const folderId = /\/folders\/([A-Za-z0-9_-]+)/.exec(path)?.[1];
  if (folderId) return { id: folderId, folder: true };

  const byPath = /\/file\/(?:u\/\d+\/)?d\/([A-Za-z0-9_-]+)/.exec(path)?.[1];
  const byQuery = url.searchParams.get("id")?.trim() ?? "";
  const id = byPath ?? (DRIVE_ID.test(byQuery) ? byQuery : "");
  if (!id || !DRIVE_ID.test(id)) return null;
  return { id, folder: false };
}

/** Direct image address for a public Drive file (also used as a video poster). */
export function driveImageUrl(id: string): string {
  return `https://lh3.googleusercontent.com/d/${encodeURIComponent(id)}=w1600`;
}

/** Direct download address for a public Drive video or PDF file. */
export function driveVideoUrl(id: string): string {
  return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`;
}

/** True when an address is already the direct form generated above, so it needs no conversion. */
export function isDirectDriveUrl(raw: string): boolean {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return false;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return false;
  const host = url.hostname.toLowerCase();
  if (host === "drive.usercontent.google.com") return url.pathname.startsWith("/download");
  if (/^lh\d+\.googleusercontent\.com$/.test(host)) {
    return /^\/d\/[A-Za-z0-9_-]+/.test(url.pathname);
  }
  if (host !== "drive.google.com") return false;
  if (url.pathname.startsWith("/uc") && url.searchParams.get("export") === "download") return true;
  return url.pathname.startsWith("/thumbnail") && Boolean(url.searchParams.get("id"));
}

/**
 * Turns a pasted Drive file link into a direct address; other links are returned trimmed.
 * Images become a direct image address; videos and PDFs become a direct download address.
 */
export function resolveDriveMediaUrl(raw: string, kind: DriveMediaKind): string {
  const value = raw.trim();
  if (isDirectDriveUrl(value)) return value;
  const link = parseDriveLink(value);
  if (!link || link.folder) return value;
  return kind === "image" ? driveImageUrl(link.id) : driveVideoUrl(link.id);
}

/** Works out whether a Drive mime type is an image, a video or something the site can't show. */
export function driveKindFromMime(mimeType: string | null | undefined): DriveFileKind {
  const mime = (mimeType ?? "").trim().toLowerCase();
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("video/")) return "video";
  return "other";
}

/** Best guess from a file name when the page didn't expose a mime type. */
export function driveKindFromFileName(fileName: string | null | undefined): DriveFileKind {
  const extension = /\.([a-z0-9]+)$/i.exec((fileName ?? "").trim())?.[1]?.toLowerCase() ?? "";
  if (["jpg", "jpeg", "png", "webp", "gif", "avif"].includes(extension)) return "image";
  if (["mp4", "webm", "mov", "m4v"].includes(extension)) return "video";
  return "other";
}

/** "Sample clip.mp4" -> "Sample clip" (keeps names without an extension as they are). */
export function driveFileTitle(fileName: string | null | undefined): string {
  return (fileName ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\.[A-Za-z0-9]{1,5}$/, "")
    .trim();
}

const fromCodePoint = (code: number) =>
  Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";

function decodeEntities(value: string): string {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function metaContent(html: string, key: string): string | null {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const name = /\b(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]?.toLowerCase();
    if (name !== key) continue;
    const content =
      /\bcontent\s*=\s*"([^"]*)"/i.exec(tag)?.[1] ?? /\bcontent\s*=\s*'([^']*)'/i.exec(tag)?.[1];
    if (content && content.trim()) return decodeEntities(content).trim();
  }
  return null;
}

/**
 * Reads the public Drive file page. It carries the file name (og:title) and mime type
 * (`"docs-dm":"video/mp4"`), which is enough to tell an image from a video and title it.
 * Returns null for private/blocked pages or anything that isn't a file link.
 */
export function parseDrivePage(rawUrl: string, html: string): DriveFileInfo | null {
  const link = parseDriveLink(rawUrl);
  if (!link || link.folder) return null;

  const title = metaContent(html, "og:title");
  const rawMime =
    /"docs-dm"\s*:\s*"([^"]+)"/.exec(html)?.[1] ??
    /"mimeType"\s*:\s*"([^"]+)"/.exec(html)?.[1] ??
    null;
  const mimeType = rawMime ? rawMime.replace(/\\\//g, "/").trim() : null;

  if (!title && !mimeType) return null;
  const kind =
    mimeType && mimeType !== "application/octet-stream"
      ? driveKindFromMime(mimeType)
      : driveKindFromFileName(title);
  return { id: link.id, title, mimeType, kind };
}
