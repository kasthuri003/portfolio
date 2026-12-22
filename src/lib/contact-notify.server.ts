export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactEmail {
  from: string;
  to: string[];
  reply_to: string;
  subject: string;
  text: string;
}

/** Where contact form alerts go when CONTACT_NOTIFY_TO isn't set. */
export const DEFAULT_NOTIFY_TO = "kasthuripirabakaran@gmail.com";
/** Resend's shared sender; works without a verified domain when sending to your own address. */
export const DEFAULT_FROM = "Portfolio Contact <onboarding@resend.dev>";

/**
 * Builds the Resend request body for a new contact message, or null when email alerts
 * aren't configured (RESEND_API_KEY is empty/missing). Messages are always stored in
 * `contact_submissions` regardless; email is only a convenience notification.
 */
export function buildContactEmail(
  input: ContactMessage,
  env: Record<string, string | undefined> = process.env,
): ContactEmail | null {
  if (!env["RESEND_API_KEY"]?.trim()) return null;
  const to = env["CONTACT_NOTIFY_TO"]?.trim() || DEFAULT_NOTIFY_TO;
  const from = env["CONTACT_FROM_EMAIL"]?.trim() || DEFAULT_FROM;
  return {
    from,
    to: [to],
    reply_to: input.email,
    subject: "New message from your portfolio contact form",
    text: `Name: ${input.name}\nEmail: ${input.email}\nSubject: ${input.subject}\n\n${input.message}`,
  };
}

/**
 * Emails the owner about a stored contact message through Resend (free tier) when
 * RESEND_API_KEY is set. Never throws: a failed email must not lose the stored message
 * or show the visitor an error.
 */
export async function sendContactNotification(
  input: ContactMessage,
  options: {
    env?: Record<string, string | undefined>;
    fetchImpl?: typeof fetch;
  } = {},
): Promise<boolean> {
  const env = options.env ?? process.env;
  const apiKey = env["RESEND_API_KEY"]?.trim();
  const email = buildContactEmail(input, env);
  if (!apiKey || !email) return false;

  const doFetch = options.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await doFetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `contact-${input.id}`,
      },
      body: JSON.stringify(email),
      signal: controller.signal,
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("contact email not sent:", response.status, detail.slice(0, 200));
      return false;
    }
    return true;
  } catch (error) {
    console.error("contact email not sent:", error instanceof Error ? error.message : error);
    return false;
  } finally {
    clearTimeout(timer);
  }
}
