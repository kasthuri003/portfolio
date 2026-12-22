import { describe, expect, it } from "vitest";

import { parseSocialLink } from "@/lib/social-embed";

describe("parseSocialLink", () => {
  it("embeds a full TikTok video link", () => {
    const r = parseSocialLink(
      "https://www.tiktok.com/@scout2015/video/6718335390845095173?lang=en",
    );
    expect(r?.platform).toBe("tiktok");
    expect(r?.embedUrl).toContain("https://www.tiktok.com/player/v1/6718335390845095173");
  });

  it("marks a short TikTok share link for lookup", () => {
    expect(parseSocialLink("https://vm.tiktok.com/ZMabc123/")).toMatchObject({
      platform: "tiktok",
      embedUrl: null,
    });
  });

  it("embeds Instagram reels and posts", () => {
    expect(parseSocialLink("https://www.instagram.com/reel/Cx1_ab-9/?igsh=abc")?.embedUrl).toBe(
      "https://www.instagram.com/reel/Cx1_ab-9/embed/",
    );
    expect(parseSocialLink("https://instagram.com/jenys/p/Babc123/")?.embedUrl).toBe(
      "https://www.instagram.com/p/Babc123/embed/",
    );
  });

  it("embeds YouTube links", () => {
    expect(parseSocialLink("https://youtu.be/dQw4w9WgXcQ")?.embedUrl).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );
    expect(parseSocialLink("https://www.youtube.com/shorts/abc123XYZ")?.aspect).toBe("portrait");
  });

  it("rejects anything else", () => {
    expect(parseSocialLink("https://example.com/video/123")).toBeNull();
    expect(parseSocialLink("not a link")).toBeNull();
    expect(parseSocialLink("https://www.instagram.com/jenys/")).toBeNull();
  });
});
