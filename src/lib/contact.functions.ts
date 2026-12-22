import { createServerFn } from "@tanstack/react-start";

import { contactSchema } from "./contact-schema";

export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((d) => contactSchema.parse(d))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const { name, email, subject, message, website } = data;
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("contact_submissions")
      .insert({ id, name, email, subject, message });
    if (error) {
      console.error("contact submission not stored:", error.message);
      return { ok: false };
    }
    if (website) return { ok: true }; // filled hidden field: stored, not emailed

    // Optional email alert through Resend (set RESEND_API_KEY). Failures are logged and
    // never undo the stored message above.
    const { sendContactNotification } = await import("./contact-notify.server");
    await sendContactNotification({ id, name, email, subject, message });
    return { ok: true };
  });
