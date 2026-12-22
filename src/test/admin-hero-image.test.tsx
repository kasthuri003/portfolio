import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { defaultContent } from "@/data/portfolio";
import type { SiteContent } from "@/lib/content-schema";

const { upload, save } = vi.hoisted(() => ({
  upload: vi.fn(async () => ({ error: null })),
  save: vi.fn(async ({ data }: { data: SiteContent }) => ({ ok: true as const, content: data })),
}));

vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/content.functions", () => ({
  saveSiteContent: (input: { data: SiteContent }) => save(input),
  getSiteContent: async () => defaultContent,
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    storage: {
      from: vi.fn(() => ({ upload })),
    },
  },
}));
vi.mock("@/lib/contact-admin.functions", () => ({
  listContactMessages: async () => ({ ok: true, messages: [] }),
  deleteContactMessage: async () => ({ ok: true }),
}));

import { AdminPanel } from "@/components/admin/AdminPanel";

const noPhotoContent: SiteContent = {
  ...defaultContent,
  personal: { ...defaultContent.personal, photo: "" },
};

describe("Admin hero image section", () => {
  beforeEach(() => {
    upload.mockClear();
    save.mockClear();
  });

  it("uploads a chosen hero image and saves its public media path", async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <AdminPanel
          initial={noPhotoContent}
          email="owner@example.com"
          onSignOut={() => undefined}
        />
      </QueryClientProvider>,
    );

    expect(screen.getByText("Hero image")).toBeInTheDocument();
    const file = new File(["image-bytes"], "portrait.png", { type: "image/png" });
    fireEvent.change(screen.getByLabelText("Choose hero image file"), {
      target: { files: [file] },
    });

    await waitFor(() => expect(upload).toHaveBeenCalledTimes(1));
    const [path, uploadedFile, options] = upload.mock.calls[0] as unknown as [
      string,
      File,
      { contentType: string },
    ];
    expect(path).toMatch(/^hero\/[a-z0-9-]+\.png$/);
    expect(uploadedFile).toBe(file);
    expect(options.contentType).toBe("image/png");

    const urlField = screen.getByLabelText("Hero image URL") as HTMLInputElement;
    await waitFor(() => expect(urlField.value).toBe(`/api/public/media/${path}`));

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const saved = save.mock.calls[0]?.[0].data as SiteContent;
    expect(saved.personal.photo).toBe(`/api/public/media/${path}`);
  });

  it("removes the hero image so the monogram card is used", async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <AdminPanel
          initial={defaultContent}
          email="owner@example.com"
          onSignOut={() => undefined}
        />
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Remove image" }));
    expect((screen.getByLabelText("Hero image URL") as HTMLInputElement).value).toBe("");

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const saved = save.mock.calls[0]?.[0].data as SiteContent;
    expect(saved.personal.photo).toBe("");
  });
});
