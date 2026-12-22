import { supabase } from "@/integrations/supabase/client";
import { MEDIA_PREFIX } from "@/lib/content-schema";

/** Admin uploads (hero image, CV, work covers and work videos) all live in this bucket. */
export const MEDIA_BUCKET = "portfolio-media";

export type MediaKind = "image" | "video" | "pdf";

const imageExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

const videoExtensions: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
};

const pdfExtensions: Record<string, string> = {
  "application/pdf": "pdf",
};

const extensionsByKind: Record<MediaKind, Record<string, string>> = {
  image: imageExtensions,
  video: videoExtensions,
  pdf: pdfExtensions,
};

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
export const MAX_PDF_BYTES = 10 * 1024 * 1024;

const maxBytesByKind: Record<MediaKind, number> = {
  image: MAX_IMAGE_BYTES,
  video: MAX_VIDEO_BYTES,
  pdf: MAX_PDF_BYTES,
};

const messages: Record<MediaKind, { type: string; size: string; failed: string; threw: string }> = {
  image: {
    type: "Choose a PNG, JPG, WebP, GIF or AVIF image.",
    size: "Keep the image under 8 MB.",
    failed:
      "The image couldn't be uploaded. Check your connection, the portfolio-media storage bucket and your admin access, then try again.",
    threw: "The image couldn't be uploaded. Check your connection and try again.",
  },
  video: {
    type: "Choose an MP4 or WebM video.",
    size: "Keep the video under 100 MB.",
    failed:
      "The video couldn't be uploaded. Check your connection, the portfolio-media storage bucket (and its file size limit) and your admin access, then try again.",
    threw: "The video couldn't be uploaded. Check your connection and try again.",
  },
  pdf: {
    type: "Choose a PDF file.",
    size: "Keep the PDF under 10 MB.",
    failed:
      "The file couldn't be uploaded. Check your connection, the portfolio-media storage bucket and your admin access, then try again.",
    threw: "The file couldn't be uploaded. Check your connection and try again.",
  },
};

/** File names must match the media route: lowercase letters, digits, hyphens and one extension. */
export function mediaFileName(extension: string) {
  const stamp = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 10);
  return `${stamp}-${random}.${extension}`;
}

export type MediaUploadResult = { ok: true; url: string } | { ok: false; error: string };

/**
 * Uploads a hero/cover image, work video or CV PDF to the public portfolio-media bucket
 * and returns the site path (`/api/public/media/<folder>/<file>`) to store in the content.
 */
export async function uploadMediaFile(
  file: File,
  kind: MediaKind,
  folder = "works",
): Promise<MediaUploadResult> {
  const extension = extensionsByKind[kind][file.type];
  if (!extension) return { ok: false, error: messages[kind].type };
  if (file.size > maxBytesByKind[kind]) return { ok: false, error: messages[kind].size };

  const path = `${folder}/${mediaFileName(extension)}`;
  try {
    const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
      contentType: file.type,
      upsert: false,
    });
    if (error) {
      console.error(`${kind} not uploaded:`, error.message);
      return { ok: false, error: messages[kind].failed };
    }
    return { ok: true, url: `${MEDIA_PREFIX}${path}` };
  } catch {
    return { ok: false, error: messages[kind].threw };
  }
}
