import { describe, expect, it } from "vitest";

import { defaultContent } from "@/data/portfolio";
import { contentSchema, mergeContent } from "@/lib/content-schema";

describe("site content rules", () => {
  it("accepts the built-in content", () => {
    expect(contentSchema.safeParse(defaultContent).success).toBe(true);
  });

  it("rejects links that are not web addresses", () => {
    const unsafe = {
      ...defaultContent,
      contact: { ...defaultContent.contact, linkedin: "javascript:alert(1)" },
    };
    expect(contentSchema.safeParse(unsafe).success).toBe(false);
  });

  it("shows saved content over the built-in content", () => {
    const merged = mergeContent(
      { contact: { ...defaultContent.contact, phone: "+94 77 000 0000" } },
      defaultContent,
    );
    expect(merged.contact.phone).toBe("+94 77 000 0000");
    expect(merged.personal).toEqual(defaultContent.personal);
  });

  it("falls back to the built-in content when nothing usable is saved", () => {
    expect(mergeContent(null, defaultContent)).toBe(defaultContent);
    expect(mergeContent({ works: "broken" }, defaultContent)).toBe(defaultContent);
  });
});
