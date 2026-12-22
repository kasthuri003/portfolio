import type { ProjectGroup, ProjectGroupId, WorkCategory, WorkItem } from "./content-schema";
import {
  driveFileTitle,
  driveImageUrl,
  driveVideoUrl,
  parseDriveLink,
  type DriveFileInfo,
} from "./drive";
import { parseSocialLink } from "./social-embed";
import type { SocialPreview } from "./social-preview";

/** Splits pasted links on any whitespace/newline and drops empty or duplicate entries. */
export function parseLinkLines(input: string): string[] {
  const seen = new Set<string>();
  const links: string[] = [];
  for (const part of input.split(/\s+/)) {
    const value = part.trim();
    if (value.length === 0 || seen.has(value)) continue;
    seen.add(value);
    links.push(value);
  }
  return links;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/g, "");
}

/** Returns `base` if free, otherwise `base-2`, `base-3`, ... */
export function uniqueId(base: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  const stem = base || "work";
  if (!used.has(stem)) return stem;
  for (let n = 2; n < 100_000; n += 1) {
    const candidate = `${stem}-${n}`;
    if (!used.has(candidate)) return candidate;
  }
  return `${stem}-${Date.now()}`;
}

/** First line of a caption, tidied up and cut to fit the work title limit (max 150). */
export function cleanWorkTitle(raw: string | null | undefined, fallback: string): string {
  const line =
    (raw ?? "")
      .split(/\r?\n/)
      .map((part) => part.replace(/\s+/g, " ").trim())
      .find((part) => part.length > 0) ?? "";
  const title = line || fallback;
  return title.length > 120 ? `${title.slice(0, 119).trimEnd()}…` : title;
}

export interface SocialWorkOptions {
  url: string;
  preview: SocialPreview | null;
  project: ProjectGroupId | "";
  category: WorkCategory;
  takenIds: Iterable<string>;
}

/**
 * Builds a portfolio item from a pasted TikTok / Instagram / YouTube link.
 * Works even when the platform didn't return details: the link still embeds on the site
 * and the title falls back to the platform name so it can be edited later.
 */
export function workFromSocial({
  url,
  preview,
  project,
  category,
  takenIds,
}: SocialWorkOptions): WorkItem | null {
  const embed = parseSocialLink(url);
  if (!embed) return null;

  const label = preview?.label ?? embed.label;
  const author = preview?.author?.trim() || null;
  const fallbackTitle = author ? `${label} · @${author}` : `${label} video`;
  const title = cleanWorkTitle(preview?.title, fallbackTitle);
  const description = author ? `${label} from @${author}` : `${label} video`;
  const slug = slugify(title);
  const base = slug.startsWith(embed.platform)
    ? slug
    : slug
      ? `${embed.platform}-${slug}`
      : `${embed.platform}-video`;
  const id = uniqueId(base, takenIds);

  return {
    id,
    title,
    category,
    description,
    tools: [],
    link: url.trim(),
    image: "",
    video: "",
    aspect: preview?.aspect ?? embed.aspect,
    project,
  };
}

export interface DriveWorkOptions {
  url: string;
  /** Name/type read from the public Drive page; null when the lookup failed. */
  file: DriveFileInfo | null;
  project: ProjectGroupId | "";
  category: WorkCategory;
  takenIds: Iterable<string>;
}

/**
 * Builds a portfolio item from a Google Drive file link. Images become a cover-only
 * piece; videos get a direct video address plus the Drive preview image as poster.
 * Non-media files (PDFs, docs) return null. Without file details the link is still
 * added as a video so it can be fixed up in the editor.
 */
export function workFromDrive({
  url,
  file,
  project,
  category,
  takenIds,
}: DriveWorkOptions): WorkItem | null {
  const link = parseDriveLink(url);
  if (!link || link.folder) return null;
  if (file && file.kind === "other") return null;

  const isImage = file?.kind === "image";
  const fallbackTitle = isImage ? "Google Drive image" : "Google Drive video";
  const title = cleanWorkTitle(driveFileTitle(file?.title), fallbackTitle);
  const slug = slugify(title);
  const base = slug.startsWith("drive-") ? slug : slug ? `drive-${slug}` : "drive-file";
  const id = uniqueId(base, takenIds);

  return {
    id,
    title,
    category,
    description: isImage ? "Google Drive image" : "Google Drive video",
    tools: [],
    link: url.trim(),
    image: driveImageUrl(link.id),
    video: isImage ? "" : driveVideoUrl(link.id),
    aspect: "landscape",
    project,
  };
}

export function createEmptyWork(takenIds: Iterable<string>): WorkItem {
  return {
    id: uniqueId("new-work", takenIds),
    title: "",
    category: "graphic-design",
    description: "",
    tools: [],
    link: "",
    image: "",
    video: "",
    aspect: "landscape",
    project: "",
  };
}

export function createEmptyProjectGroup(takenIds: Iterable<string>): ProjectGroup {
  return {
    id: uniqueId("new-project", takenIds),
    title: "",
    category: "graphic-design",
    description: "",
    skills: [],
    services: [],
  };
}
