import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { defaultContent } from "@/data/portfolio";
import type { SiteContent } from "@/lib/content-schema";

const save = vi.fn(async ({ data }: { data: SiteContent }) => ({
  ok: true as const,
  content: data,
}));

vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/content.functions", () => ({
  saveSiteContent: (input: { data: SiteContent }) => save(input),
  getSiteContent: async () => defaultContent,
}));
vi.mock("@/lib/contact-admin.functions", () => ({
  listContactMessages: async () => ({ ok: true, messages: [] }),
  deleteContactMessage: async () => ({ ok: true }),
}));
vi.mock("@/lib/social.functions", () => ({
  getSocialPreview: vi.fn(async () => null),
  getTikTokPreview: vi.fn(async () => ({ id: null, thumbnail: null, title: null })),
}));

import { AdminPanel } from "@/components/admin/AdminPanel";

function openTab(name: string) {
  const tab = screen.getByRole("tab", { name });
  fireEvent.mouseDown(tab, { button: 0 });
  fireEvent.click(tab);
}

function renderPanel(initial: SiteContent = defaultContent) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AdminPanel initial={initial} email="owner@example.com" onSignOut={() => undefined} />
    </QueryClientProvider>,
  );
}

describe("Admin panel sections", () => {
  beforeEach(() => {
    save.mockClear();
  });

  it("has a tab for every navigation section and saves contact details from the Contact tab", async () => {
    renderPanel();

    for (const name of [
      "Home",
      "About",
      "Skills",
      "Experience",
      "Projects",
      "Portfolio",
      "Contact",
    ]) {
      expect(screen.getByRole("tab", { name })).toBeInTheDocument();
    }

    openTab("Contact");
    const email = await screen.findByLabelText("Email");
    fireEvent.change(email, { target: { value: "hello@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const saved = save.mock.calls[0]?.[0].data as SiteContent;
    expect(saved.contact.email).toBe("hello@example.com");
  });

  it("adds and edits a project track", async () => {
    renderPanel();

    openTab("Projects");
    fireEvent.click(await screen.findByRole("button", { name: "Add project track" }));

    const title = screen.getAllByLabelText("Title").at(-1) as HTMLElement;
    fireEvent.change(title, { target: { value: "Brand Campaigns" } });

    const skills = screen.getAllByRole("button", { name: "Add skill" });
    const lastSkill = skills.at(-1);
    expect(lastSkill).toBeDefined();
    fireEvent.click(lastSkill as HTMLElement);
    fireEvent.change(
      screen.getAllByLabelText("Skills this track draws on 1").at(-1) as HTMLElement,
      {
        target: { value: "Graphic Design" },
      },
    );

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const saved = save.mock.calls[0]?.[0].data as SiteContent;
    const added = saved.projectGroups.at(-1);
    expect(added).toMatchObject({ title: "Brand Campaigns", skills: ["Graphic Design"] });
  });

  it("removes a project track and keeps its linked work in the gallery", async () => {
    const linked: SiteContent = {
      ...defaultContent,
      works: [
        {
          id: "reel-01",
          title: "Launch reel",
          category: "video-editing",
          description: "",
          tools: [],
          link: "",
          image: "",
          video: "",
          aspect: "portrait",
          project: "video-editing",
        },
      ],
    };
    renderPanel(linked);

    openTab("Projects");
    fireEvent.click(await screen.findByRole("button", { name: "Remove project track 3" }));
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const saved = save.mock.calls[0]?.[0].data as SiteContent;
    expect(saved.projectGroups.map((group) => group.id)).not.toContain("video-editing");
    expect(saved.works).toHaveLength(1);
    expect(saved.works[0]?.project).toBe("");
  });
});
