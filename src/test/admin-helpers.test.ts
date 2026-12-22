import { describe, expect, it } from "vitest";

import { defaultContent } from "@/data/portfolio";
import {
  cleanWorkTitle,
  createEmptyWork,
  parseLinkLines,
  uniqueId,
  workFromSocial,
} from "@/lib/admin-helpers";
import { contentSchema } from "@/lib/content-schema";
import type { SocialPreview } from "@/lib/social-preview";

const instagramPreview: SocialPreview = {
  platform: "instagram",
  label: "Instagram",
  id: null,
  title: "Colombo launch reel\nMore details in the caption",
  author: "kasthuri",
  authorUrl: "https://www.instagram.com/kasthuri",
  thumbnail: "https://cdn.example/cover.jpg",
  embedUrl: "https://www.instagram.com/reel/DaI91choaNb/embed/",
  aspect: "portrait",
};

describe("admin helpers", () => {
  it("splits pasted links and drops duplicates", () => {
    expect(
      parseLinkLines(
        " https://www.tiktok.com/@a/video/1 \n\nhttps://www.instagram.com/reel/abc/  https://www.tiktok.com/@a/video/1 ",
      ),
    ).toEqual(["https://www.tiktok.com/@a/video/1", "https://www.instagram.com/reel/abc/"]);
  });

  it("builds a unique, URL-safe id", () => {
    expect(uniqueId("video", [])).toBe("video");
    expect(uniqueId("video", ["video", "video-2"])).toBe("video-3");
    expect(uniqueId("", [])).toBe("work");
  });

  it("keeps titles to the first line and within the limit", () => {
    expect(cleanWorkTitle("Line one\nLine two", "Fallback")).toBe("Line one");
    expect(cleanWorkTitle("   ", "Fallback title")).toBe("Fallback title");
    expect(cleanWorkTitle("x".repeat(300), "Fallback")).toHaveLength(120);
  });

  it("creates a project work item from a fetched Instagram link", () => {
    const work = workFromSocial({
      url: "https://www.instagram.com/reel/DaI91choaNb/?igsh=abc",
      preview: instagramPreview,
      project: "social-campaigns",
      category: "social-media",
      takenIds: [],
    });
    expect(work).toMatchObject({
      title: "Colombo launch reel",
      description: "Instagram from @kasthuri",
      category: "social-media",
      project: "social-campaigns",
      aspect: "portrait",
      link: "https://www.instagram.com/reel/DaI91choaNb/?igsh=abc",
      image: "",
      video: "",
      tools: [],
    });
    expect(work?.id).toMatch(/^instagram-colombo-launch-reel/);
    // The generated item must pass the same rules as content saved from the panel.
    expect(contentSchema.safeParse({ ...defaultContent, works: work ? [work] : [] }).success).toBe(
      true,
    );
  });

  it("still adds a link when the preview lookup failed", () => {
    const work = workFromSocial({
      url: "https://www.tiktok.com/@jenys/video/6718335390845095173",
      preview: null,
      project: "",
      category: "video-editing",
      takenIds: ["tiktok-video"],
    });
    expect(work).toMatchObject({
      id: "tiktok-video-2",
      title: "TikTok video",
      category: "video-editing",
      project: "",
      aspect: "portrait",
    });
  });

  it("rejects links that aren't TikTok, Instagram or YouTube", () => {
    expect(
      workFromSocial({
        url: "https://example.com/video/1",
        preview: null,
        project: "",
        category: "video-editing",
        takenIds: [],
      }),
    ).toBeNull();
  });

  it("creates blank manual work items with unique ids", () => {
    expect(createEmptyWork([])).toMatchObject({
      id: "new-work",
      category: "graphic-design",
      aspect: "landscape",
      project: "",
    });
    expect(createEmptyWork(["new-work"]).id).toBe("new-work-2");
  });
});
