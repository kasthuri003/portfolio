import { describe, expect, it, vi } from "vitest";

import { buildContactEmail, sendContactNotification } from "@/lib/contact-notify.server";

const message = {
  id: "11111111-1111-1111-1111-111111111111",
  name: "Nimal",
  email: "nimal@example.com",
  subject: "Reel edit",
  message: "Can you edit a launch reel?",
};

describe("contact email alerts", () => {
  it("does nothing when RESEND_API_KEY is not configured", () => {
    expect(buildContactEmail(message, {})).toBeNull();
    expect(buildContactEmail(message, { RESEND_API_KEY: "   " })).toBeNull();
  });

  it("builds the alert with sensible defaults", () => {
    const email = buildContactEmail(message, { RESEND_API_KEY: "re_test" });
    expect(email).toEqual({
      from: "Portfolio Contact <onboarding@resend.dev>",
      to: ["kasthuripirabakaran@gmail.com"],
      reply_to: "nimal@example.com",
      subject: "New message from your portfolio contact form",
      text: "Name: Nimal\nEmail: nimal@example.com\nSubject: Reel edit\n\nCan you edit a launch reel?",
    });
  });

  it("honours CONTACT_NOTIFY_TO and CONTACT_FROM_EMAIL overrides", () => {
    const email = buildContactEmail(message, {
      RESEND_API_KEY: "re_test",
      CONTACT_NOTIFY_TO: "owner@example.com",
      CONTACT_FROM_EMAIL: "Portfolio <hello@example.com>",
    });
    expect(email?.to).toEqual(["owner@example.com"]);
    expect(email?.from).toBe("Portfolio <hello@example.com>");
  });

  it("posts to Resend with the API key and idempotency key", async () => {
    const fetchImpl = vi.fn(
      async () => new Response(JSON.stringify({ id: "email_1" }), { status: 200 }),
    );
    const sent = await sendContactNotification(message, {
      env: { RESEND_API_KEY: "re_test" },
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(sent).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.method).toBe("POST");
    expect((init.headers as Record<string, string>)["Authorization"]).toBe("Bearer re_test");
    expect((init.headers as Record<string, string>)["Idempotency-Key"]).toBe(
      `contact-${message.id}`,
    );
    expect(JSON.parse(String(init.body))).toMatchObject({
      to: ["kasthuripirabakaran@gmail.com"],
      reply_to: "nimal@example.com",
    });
  });

  it("returns false instead of throwing when Resend fails or the network is down", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const failing = vi.fn(async () => new Response("nope", { status: 500 }));
    const rejected = vi.fn(async () => {
      throw new Error("offline");
    });

    await expect(
      sendContactNotification(message, {
        env: { RESEND_API_KEY: "re_test" },
        fetchImpl: failing as unknown as typeof fetch,
      }),
    ).resolves.toBe(false);
    await expect(
      sendContactNotification(message, {
        env: { RESEND_API_KEY: "re_test" },
        fetchImpl: rejected as unknown as typeof fetch,
      }),
    ).resolves.toBe(false);
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it("does not call the network without an API key", async () => {
    const fetchImpl = vi.fn();
    const sent = await sendContactNotification(message, {
      env: {},
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(sent).toBe(false);
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
