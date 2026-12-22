import { describe, expect, it } from "vitest";

import { parseInstagramEmbedHtml, parseOEmbed } from "@/lib/social-preview";

describe("social preview parsing", () => {
  it("reads a TikTok oEmbed response and builds the player URL", () => {
    const preview = parseOEmbed("https://vm.tiktok.com/ZMabc123/", {
      title: "Behind the scenes",
      author_name: "jenysdigital",
      author_url: "https://www.tiktok.com/@jenysdigital",
      thumbnail_url: "https://cdn.example/tiktok.jpg",
      embed_product_id: "6718335390845095173",
    });
    expect(preview).toMatchObject({
      platform: "tiktok",
      id: "6718335390845095173",
      title: "Behind the scenes",
      author: "jenysdigital",
      thumbnail: "https://cdn.example/tiktok.jpg",
      embedUrl: "https://www.tiktok.com/player/v1/6718335390845095173?music_info=1&description=1",
      aspect: "portrait",
    });
  });

  it("reads an Instagram oEmbed response", () => {
    const preview = parseOEmbed("https://www.instagram.com/reel/DaI91choaNb/?igsh=xyz", {
      title: "Colombo launch reel",
      author_name: "kasthuri",
      thumbnail_url: "https://cdn.example/instagram.jpg",
    });
    expect(preview).toMatchObject({
      platform: "instagram",
      title: "Colombo launch reel",
      author: "kasthuri",
      thumbnail: "https://cdn.example/instagram.jpg",
      embedUrl: "https://www.instagram.com/reel/DaI91choaNb/embed/",
      aspect: "portrait",
    });
  });

  it("reads a YouTube oEmbed response and keeps landscape for normal videos", () => {
    const preview = parseOEmbed("https://www.youtube.com/watch?v=dQw4w9WgXcQ", {
      title: "Showreel",
      author_name: "Kasthuri",
      thumbnail_url: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
    });
    expect(preview).toMatchObject({
      platform: "youtube",
      title: "Showreel",
      author: "Kasthuri",
      embedUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
      aspect: "landscape",
    });
  });

  it("ignores responses for links that aren't social posts", () => {
    expect(parseOEmbed("https://example.com/video/1", { title: "Nope" })).toBeNull();
    expect(parseOEmbed("https://www.instagram.com/reel/DaI91choaNb/", null)).toBeNull();
  });

  it("falls back to the escaped embed page for Instagram", () => {
    const html =
      '...\\"display_url\\":\\"https:\\\\\\/\\\\\\/cdn.example\\\\\\/cover.jpg?ig_cache_key=abc\\\\u00253D\\"...,' +
      '\\"edge_media_to_caption\\":{\\"edges\\":[{\\"node\\":{\\"text\\":\\"Launch reel\\"}}]},' +
      '\\"owner\\":{\\"username\\":\\"kasthuri\\"}...';
    const preview = parseInstagramEmbedHtml("https://www.instagram.com/reel/DaI91choaNb/", html);
    expect(preview).toMatchObject({
      platform: "instagram",
      title: "Launch reel",
      author: "kasthuri",
      thumbnail: "https://cdn.example/cover.jpg?ig_cache_key=abc=",
    });
  });

  it("returns null from the embed fallback when the page has no post details", () => {
    expect(
      parseInstagramEmbedHtml("https://www.instagram.com/reel/DaI91choaNb/", "<html></html>"),
    ).toBeNull();
  });
});
