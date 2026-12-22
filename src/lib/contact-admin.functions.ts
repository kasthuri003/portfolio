import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export type ContactMessagesResult =
  { ok: true; messages: ContactMessage[] } | { ok: false; error: string };

export type DeleteContactMessageResult = { ok: true } | { ok: false; error: string };

/** Admin only: messages sent through the public contact form, newest first. */
export const listContactMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ContactMessagesResult> => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError || isAdmin !== true) {
      return { ok: false, error: "This account can't view contact messages." };
    }

    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data, error } = await supabaseAdmin
        .from("contact_submissions")
        .select("id,name,email,subject,message,created_at")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) {
        console.error("contact messages not loaded:", error.message);
        return { ok: false, error: "Messages couldn't be loaded. Please try again." };
      }
      return {
        ok: true,
        messages: (data ?? []).map((row) => ({
          id: row.id,
          name: row.name,
          email: row.email,
          subject: row.subject,
          message: row.message,
          createdAt: row.created_at,
        })),
      };
    } catch (error) {
      console.error("contact messages not loaded:", error);
      return { ok: false, error: "Messages couldn't be loaded. Please try again." };
    }
  });

/** Admin only: removes one contact form message. */
export const deleteContactMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }): Promise<DeleteContactMessageResult> => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError || isAdmin !== true) {
      return { ok: false, error: "This account can't delete contact messages." };
    }

    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { error } = await supabaseAdmin.from("contact_submissions").delete().eq("id", data.id);
      if (error) {
        console.error("contact message not deleted:", error.message);
        return { ok: false, error: "The message couldn't be deleted. Please try again." };
      }
      return { ok: true };
    } catch (error) {
      console.error("contact message not deleted:", error);
      return { ok: false, error: "The message couldn't be deleted. Please try again." };
    }
  });
