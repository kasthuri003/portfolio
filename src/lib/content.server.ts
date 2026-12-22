import { createClient } from "@supabase/supabase-js";

import { defaultContent } from "@/data/portfolio";
import type { Database } from "@/integrations/supabase/types";

import { mergeContent, type SiteContent } from "./content-schema";

/** Reads the published site content; falls back to the built-in content if nothing is saved or the read fails. */
export async function readSiteContent(): Promise<SiteContent> {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return defaultContent;

  const client = createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      // Opaque sb_ keys aren't JWTs; send only apikey, not the default Authorization bearer.
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });

  const { data, error } = await client
    .from("site_content")
    .select("content")
    .eq("id", "main")
    .maybeSingle();
  if (error) {
    console.error("site content not loaded:", error.message);
    return defaultContent;
  }
  return mergeContent(data?.content, defaultContent);
}
