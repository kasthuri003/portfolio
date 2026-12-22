import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { defaultContent } from "@/data/portfolio";

const save = vi.fn(async ({ data }: { data: unknown }) => ({ ok: true, content: data }));

vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/content.functions", () => ({
  saveSiteContent: (input: { data: unknown }) => save(input),
  getSiteContent: async () => defaultContent,
}));
vi.mock("@/lib/contact-admin.functions", () => ({
  listContactMessages: async () => ({ ok: true, messages: [] }),
  deleteContactMessage: async () => ({ ok: true }),
}));

import { AdminPanel } from "@/components/admin/AdminPanel";

describe("Admin panel", () => {
  it("saves the whole content with the edited value", async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <AdminPanel
          initial={defaultContent}
          email="owner@example.com"
          onSignOut={() => undefined}
        />
      </QueryClientProvider>,
    );
    const saveButton = screen.getByRole("button", { name: "Save changes" });
    expect(saveButton).toHaveProperty("disabled", true);

    fireEvent.change(screen.getByLabelText("Location"), {
      target: { value: "Colombo, Sri Lanka" },
    });
    expect(saveButton).toHaveProperty("disabled", false);
    fireEvent.click(saveButton);

    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    expect(save.mock.calls[0]?.[0].data).toEqual({
      ...defaultContent,
      personal: { ...defaultContent.personal, location: "Colombo, Sri Lanka" },
    });
  });
});
