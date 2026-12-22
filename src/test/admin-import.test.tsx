import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { defaultContent } from "@/data/portfolio";
import type { SiteContent } from "@/lib/content-schema";
import type { SocialPreview } from "@/lib/social-preview";

const save = vi.fn(async ({ data }: { data: SiteContent }) => ({
  ok: true as const,
  content: data,
}));

const instagramPreview: SocialPreview = {
  platform: "instagram",
  label: "Instagram",
  id: null,
  title: "Colombo launch reel",
  author: "kasthuri",
  authorUrl: "https://www.instagram.com/kasthuri",
  thumbnail: "https://cdn.example/cover.jpg",
  embedUrl: "https://www.instagram.com/reel/DaI91choaNb/embed/",
  aspect: "portrait",
};

const getSocialPreview = vi.fn(async ({ data }: { data: { url: string } }) =>
  data.url.includes("instagram.com") ? instagramPreview : null,
);

vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/content.functions", () => ({
  saveSiteContent: (input: { data: SiteContent }) => save(input),
  getSiteContent: async () => defaultContent,
}));
vi.mock("@/lib/social.functions", () => ({
  getSocialPreview: (input: { data: { url: string } }) => getSocialPreview(input),
  getTikTokPreview: async () => ({ id: null, thumbnail: null, title: null }),
}));
vi.mock("@/lib/contact-admin.functions", () => ({
  listContactMessages: async () => ({ ok: true, messages: [] }),
  deleteContactMessage: async () => ({ ok: true }),
}));

import { AdminPanel } from "@/components/admin/AdminPanel";

function openWorkTab() {
  const tab = screen.getByRole("tab", { name: "Portfolio" });
  fireEvent.mouseDown(tab, { button: 0 });
  fireEvent.click(tab);
}

describe("Admin panel social import", () => {
  it("fetches a pasted Instagram reel and adds it to the chosen project", async () => {
    save.mockClear();
    getSocialPreview.mockClear();

    render(
      <QueryClientProvider client={new QueryClient()}>
        <AdminPanel
          initial={defaultContent}
          email="owner@example.com"
          onSignOut={() => undefined}
        />
      </QueryClientProvider>,
    );

    openWorkTab();

    expect(await screen.findByLabelText("Video links")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Add to project"), {
      target: { value: "social-campaigns" },
    });
    // Picking a project switches the category to that project's default.
    expect(screen.getByLabelText("Category")).toHaveValue("social-media");

    fireEvent.change(screen.getByLabelText("Video links"), {
      target: { value: "https://www.instagram.com/reel/DaI91choaNb/?igsh=abc" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Fetch & add/i }));

    await waitFor(() => expect(getSocialPreview).toHaveBeenCalledTimes(1));
    expect(
      await screen.findByText(/Added 1 item to Social Media Campaign Designs/i),
    ).toBeInTheDocument();

    const saveButton = screen.getByRole("button", { name: "Save changes" });
    expect(saveButton).toHaveProperty("disabled", false);
    fireEvent.click(saveButton);

    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const saved = save.mock.calls[0]?.[0].data as SiteContent;
    expect(saved.works).toHaveLength(1);
    expect(saved.works[0]).toMatchObject({
      title: "Colombo launch reel",
      description: "Instagram from @kasthuri",
      category: "social-media",
      project: "social-campaigns",
      aspect: "portrait",
      link: "https://www.instagram.com/reel/DaI91choaNb/?igsh=abc",
    });
  });
});
