import { createFileRoute } from "@tanstack/react-router";

/**
 * Public address for files uploaded in the admin panel (photo, CV, work images and videos).
 * The storage itself is private, so this hands the visitor a short-lived link to the file.
 * Everything in the "portfolio-media" bucket is meant to be seen by visitors.
 */
export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        if (!/^[a-z]+\/[A-Za-z0-9-]+(\.[a-z0-9]+)?$/.test(path)) {
          return new Response("Not found", { status: 404 });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage
          .from("portfolio-media")
          .createSignedUrl(path, 60 * 60);
        if (error || !data?.signedUrl) return new Response("Not found", { status: 404 });

        // The browser must be sent to the browser-facing backend address.
        const target = new URL(data.signedUrl);
        const publicBase = import.meta.env["VITE_SUPABASE_URL"];
        if (typeof publicBase === "string" && publicBase) {
          const base = new URL(publicBase);
          target.protocol = base.protocol;
          target.host = base.host;
        }
        return new Response(null, {
          status: 302,
          headers: { Location: target.toString(), "Cache-Control": "public, max-age=1800" },
        });
      },
    },
  },
});
