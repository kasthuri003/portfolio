import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";

import { contentSchema, type SiteContent } from "./content-schema";
import { readSiteContent } from "./content.server";

/** The content every visitor sees. */
export const getSiteContent = createServerFn({ method: "GET" }).handler(
  async (): Promise<SiteContent> => readSiteContent(),
);

export type SaveResult = { ok: true; content: SiteContent } | { ok: false; error: string };

/** Admin only: replaces the published content. The database rules reject anyone else as well. */
export const saveSiteContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => contentSchema.parse(d))
  .handler(async ({ data, context }): Promise<SaveResult> => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError || isAdmin !== true) {
      return { ok: false, error: "This account can't edit the portfolio." };
    }
    const { error } = await context.supabase.from("site_content").upsert({
      id: "main",
      content: data as unknown as NonNullable<Json>,
      updated_at: new Date().toISOString(),
    });
    if (error) {
      console.error("site content not saved:", error.message);
      return { ok: false, error: "Your changes couldn't be saved. Please try again." };
    }
    return { ok: true, content: data };
  });
