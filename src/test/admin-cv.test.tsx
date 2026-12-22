import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { defaultContent } from "@/data/portfolio";
import type { SiteContent } from "@/lib/content-schema";

const { upload, save } = vi.hoisted(() => ({
  upload: vi.fn(
    async (
      _path: string,
      _file: File,
      _options: { contentType: string; upsert: boolean },
    ): Promise<{ error: null | { message: string } }> => ({ error: null }),
  ),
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

const CV_ID = "1CvAbCdEfGhIjKlMnOpQrStUvWxYz123";

function renderPanel(initial: SiteContent = defaultContent) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AdminPanel initial={initial} email="owner@example.com" onSignOut={() => undefined} />
    </QueryClientProvider>,
  );
}

describe("Admin CV section", () => {
  beforeEach(() => {
    upload.mockClear();
    save.mockClear();
  });

  it("uploads a CV PDF and saves its public media path", async () => {
    renderPanel();

    expect(screen.getByText("CV URL (PDF)")).toBeInTheDocument();
    const file = new File(["%PDF-1.4 cv"], "Kasthuri-CV.pdf", { type: "application/pdf" });
    fireEvent.change(screen.getByLabelText("Choose CV file"), { target: { files: [file] } });

    await waitFor(() => expect(upload).toHaveBeenCalledTimes(1));
    const [path, uploadedFile, options] = upload.mock.calls[0] as unknown as [
      string,
      File,
      { contentType: string },
    ];
    expect(path).toMatch(/^cv\/[a-z0-9-]+\.pdf$/);
    expect(uploadedFile).toBe(file);
    expect(options.contentType).toBe("application/pdf");

    const urlField = screen.getByLabelText("CV URL (PDF)") as HTMLInputElement;
    await waitFor(() => expect(urlField.value).toBe(`/api/public/media/${path}`));
    expect(screen.getByText(/CV uploaded/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const saved = save.mock.calls[0]?.[0].data as SiteContent;
    expect(saved.personal.cvUrl).toBe(`/api/public/media/${path}`);
  });

  it("rejects files that are not PDFs", async () => {
    renderPanel();

    const file = new File(["image"], "photo.png", { type: "image/png" });
    fireEvent.change(screen.getByLabelText("Choose CV file"), { target: { files: [file] } });

    expect(await screen.findByText("Choose a PDF file.")).toBeInTheDocument();
    expect(upload).not.toHaveBeenCalled();
    expect((screen.getByLabelText("CV URL (PDF)") as HTMLInputElement).value).toBe("");
  });

  it("converts a pasted Google Drive link into a direct download address", async () => {
    renderPanel();

    const field = screen.getByLabelText("CV URL (PDF)") as HTMLInputElement;
    fireEvent.paste(field, {
      clipboardData: {
        getData: () => `https://drive.google.com/file/d/${CV_ID}/view?usp=sharing`,
      },
    });

    await waitFor(() =>
      expect(field.value).toBe(`https://drive.google.com/uc?export=download&id=${CV_ID}`),
    );
    expect(screen.getByText(/Google Drive link converted/i)).toBeInTheDocument();
    expect(screen.queryByText(/Google Drive link detected/i)).not.toBeInTheDocument();
  });

  it("removes the CV so the Download CV button is hidden", async () => {
    renderPanel({
      ...defaultContent,
      personal: { ...defaultContent.personal, cvUrl: "/api/public/media/cv/old.pdf" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Remove CV" }));
    expect((screen.getByLabelText("CV URL (PDF)") as HTMLInputElement).value).toBe("");

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const saved = save.mock.calls[0]?.[0].data as SiteContent;
    expect(saved.personal.cvUrl).toBe("");
  });
});
