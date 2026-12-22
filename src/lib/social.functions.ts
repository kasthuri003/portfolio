import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { SocialPreview } from "./social-preview";
import { lookupSocialPreview } from "./social.lookup.server";

export type { SocialPreview };

export interface TikTokPreview {
  id: string | null;
  thumbnail: string | null;
  title: string | null;
}

const EMPTY: TikTokPreview = { id: null, thumbnail: null, title: null };
const urlInput = z.object({ url: z.string().trim().url().max(500) });

/** Looks up any supported social link (TikTok, Instagram, YouTube); null for anything else. */
export const getSocialPreview = createServerFn({ method: "GET" })
  .inputValidator((d) => urlInput.parse(d))
  .handler(async ({ data }): Promise<SocialPreview | null> => lookupSocialPreview(data.url));

/** Looks a TikTok link up (short share links included) to get its video id and cover image. */
export const getTikTokPreview = createServerFn({ method: "GET" })
  .inputValidator((d) => urlInput.parse(d))
  .handler(async ({ data }): Promise<TikTokPreview> => {
    const preview = await lookupSocialPreview(data.url);
    if (!preview || preview.platform !== "tiktok") return EMPTY;
    return { id: preview.id, thumbnail: preview.thumbnail, title: preview.title };
  });
