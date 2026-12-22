import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { defaultContent } from "@/data/portfolio";

const { save, list, remove } = vi.hoisted(() => ({
  save: vi.fn(async ({ data }: { data: unknown }) => ({ ok: true as const, content: data })),
  list: vi.fn(async () => ({
    ok: true as const,
    messages: [
      {
        id: "8b6f8a0e-5f6f-4a4e-9e8a-2f4b8c6d1a2b",
        name: "Nimal Perera",
        email: "nimal@example.com",
        subject: "Brand shoot inquiry",
        message: "Hi! I would love to discuss a product shoot next month.",
        createdAt: "2026-12-20T09:15:00.000Z",
      },
    ],
  })),
  remove: vi.fn(async (_input: { data: { id: string } }) => ({ ok: true as const })),
}));

vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/content.functions", () => ({
  saveSiteContent: (input: { data: unknown }) => save(input),
  getSiteContent: async () => defaultContent,
}));
vi.mock("@/lib/contact-admin.functions", () => ({
  listContactMessages: () => list(),
  deleteContactMessage: (input: { data: { id: string } }) => remove(input),
}));

import { AdminPanel } from "@/components/admin/AdminPanel";

function renderPanel() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AdminPanel initial={defaultContent} email="owner@example.com" onSignOut={() => undefined} />
    </QueryClientProvider>,
  );
}

function openContactTab() {
  const tab = screen.getByRole("tab", { name: "Contact" });
  fireEvent.mouseDown(tab, { button: 0 });
  fireEvent.click(tab);
}

describe("Admin contact messages", () => {
  beforeEach(() => {
    list.mockClear();
    remove.mockClear();
  });

  it("lists messages sent from the contact form and shows their details", async () => {
    renderPanel();
    openContactTab();

    const subject = await screen.findByText("Brand shoot inquiry");
    expect(screen.getByText(/Nimal Perera/)).toBeInTheDocument();
    expect(screen.getByText(/nimal@example\.com/)).toBeInTheDocument();

    fireEvent.click(subject);
    expect(
      await screen.findByText("Hi! I would love to discuss a product shoot next month."),
    ).toBeInTheDocument();
  });

  it("deletes a contact message after confirmation in the list", async () => {
    renderPanel();
    openContactTab();

    await screen.findByText("Brand shoot inquiry");
    fireEvent.click(screen.getByRole("button", { name: "Delete message from Nimal Perera" }));

    await waitFor(() => expect(remove).toHaveBeenCalledTimes(1));
    expect(remove.mock.calls[0]?.[0]).toEqual({
      data: { id: "8b6f8a0e-5f6f-4a4e-9e8a-2f4b8c6d1a2b" },
    });
  });
});
