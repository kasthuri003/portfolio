import { describe, expect, it } from "vitest";

import { defaultContent } from "@/data/portfolio";
import { workFromDrive } from "@/lib/admin-helpers";
import { contentSchema } from "@/lib/content-schema";
import {
  driveFileTitle,
  driveImageUrl,
  driveKindFromFileName,
  driveVideoUrl,
  isDirectDriveUrl,
  parseDriveLink,
  parseDrivePage,
  resolveDriveMediaUrl,
} from "@/lib/drive";

const FILE_ID = "1AbCdEfGhIjKlMnOpQrStUvWxYz12345";
const FOLDER_ID = "1ZyXwVuTsRqPoNmLkJiHgFeDcBa98765";

describe("Google Drive link helpers", () => {
  it("reads file ids from the common Drive share link formats", () => {
    for (const url of [
      `https://drive.google.com/file/d/${FILE_ID}/view?usp=sharing`,
      `https://drive.google.com/file/u/0/d/${FILE_ID}/view`,
      `https://drive.google.com/open?id=${FILE_ID}`,
      `https://drive.google.com/uc?export=download&id=${FILE_ID}`,
      `https://drive.google.com/thumbnail?id=${FILE_ID}&sz=w1600`,
      `https://drive.usercontent.google.com/download?id=${FILE_ID}&export=download&confirm=t`,
    ]) {
      expect(parseDriveLink(url)).toEqual({ id: FILE_ID, folder: false });
    }
  });

  it("flags Drive folder links so the admin can explain that only files work", () => {
    expect(
      parseDriveLink(`https://drive.google.com/drive/folders/${FOLDER_ID}?usp=sharing`),
    ).toEqual({ id: FOLDER_ID, folder: true });
  });

  it("ignores links that are not Google Drive files", () => {
    expect(parseDriveLink("https://example.com/file/d/abc")).toBeNull();
    expect(parseDriveLink("not a url")).toBeNull();
    expect(parseDriveLink("javascript:alert(1)")).toBeNull();
    expect(parseDriveLink("https://drive.google.com/drive/my-drive")).toBeNull();
  });

  it("converts Drive links into direct image and video addresses", () => {
    const share = `https://drive.google.com/file/d/${FILE_ID}/view?usp=sharing`;
    expect(resolveDriveMediaUrl(share, "image")).toBe(
      `https://lh3.googleusercontent.com/d/${FILE_ID}=w1600`,
    );
    expect(resolveDriveMediaUrl(share, "video")).toBe(
      `https://drive.google.com/uc?export=download&id=${FILE_ID}`,
    );
    // Non-Drive and folder links stay untouched.
    expect(resolveDriveMediaUrl(" https://cdn.example/cover.jpg ", "image")).toBe(
      "https://cdn.example/cover.jpg",
    );
    const folder = `https://drive.google.com/drive/folders/${FOLDER_ID}`;
    expect(resolveDriveMediaUrl(folder, "video")).toBe(folder);
    expect(driveImageUrl(FILE_ID)).toContain(FILE_ID);
    expect(driveVideoUrl(FILE_ID)).toContain(FILE_ID);

    // PDFs use the direct download address, and direct addresses are left alone.
    expect(resolveDriveMediaUrl(share, "pdf")).toBe(driveVideoUrl(FILE_ID));
    expect(resolveDriveMediaUrl(driveVideoUrl(FILE_ID), "video")).toBe(driveVideoUrl(FILE_ID));
    expect(resolveDriveMediaUrl(driveImageUrl(FILE_ID), "image")).toBe(driveImageUrl(FILE_ID));
    expect(isDirectDriveUrl(driveVideoUrl(FILE_ID))).toBe(true);
    expect(isDirectDriveUrl(driveImageUrl(FILE_ID))).toBe(true);
    expect(isDirectDriveUrl(share)).toBe(false);
  });

  it("reads the file name and mime type from a public Drive page", () => {
    const html = `<html><head>
      <meta property="og:title" content="Campaign &amp; launch.mp4">
      </head><body><script>window["_DRIVE_ivd"]={"docs-dm":"video\\/mp4"};</script></body></html>`;
    expect(parseDrivePage(`https://drive.google.com/file/d/${FILE_ID}/view`, html)).toEqual({
      id: FILE_ID,
      title: "Campaign & launch.mp4",
      mimeType: "video/mp4",
      kind: "video",
    });

    const imageHtml = `<meta property="og:title" content="Poster.png"><script>{"docs-dm":"image/png"}</script>`;
    expect(
      parseDrivePage(`https://drive.google.com/file/d/${FILE_ID}/view`, imageHtml),
    ).toMatchObject({ title: "Poster.png", kind: "image" });

    const pdfHtml = `<meta property="og:title" content="CV.pdf"><script>{"docs-dm":"application/pdf"}</script>`;
    expect(
      parseDrivePage(`https://drive.google.com/file/d/${FILE_ID}/view`, pdfHtml),
    ).toMatchObject({
      kind: "other",
    });
  });

  it("falls back to the file extension and returns null for unreadable pages", () => {
    const noMime = `<meta property="og:title" content="Reel.MP4">`;
    expect(parseDrivePage(`https://drive.google.com/file/d/${FILE_ID}/view`, noMime)).toMatchObject(
      {
        kind: "video",
      },
    );
    expect(
      parseDrivePage(`https://drive.google.com/file/d/${FILE_ID}/view`, "<html>Sign in</html>"),
    ).toBeNull();
    expect(
      parseDrivePage(`https://drive.google.com/drive/folders/${FOLDER_ID}`, noMime),
    ).toBeNull();
  });

  it("tidies Drive file names into titles", () => {
    expect(driveFileTitle("Campaign reel.mp4")).toBe("Campaign reel");
    expect(driveFileTitle("  my   poster.PNG ")).toBe("my poster");
    expect(driveFileTitle(null)).toBe("");
    expect(driveKindFromFileName("cover.jpeg")).toBe("image");
    expect(driveKindFromFileName("notes.txt")).toBe("other");
  });
});

describe("work items from Google Drive", () => {
  const base = {
    project: "video-editing" as const,
    category: "video-editing" as const,
    takenIds: [] as string[],
  };

  it("builds a video item with a poster image and the original Drive link", () => {
    const url = `https://drive.google.com/file/d/${FILE_ID}/view?usp=sharing`;
    const work = workFromDrive({
      ...base,
      url,
      file: { id: FILE_ID, title: "Campaign reel.mp4", mimeType: "video/mp4", kind: "video" },
    });
    expect(work).toMatchObject({
      title: "Campaign reel",
      category: "video-editing",
      project: "video-editing",
      description: "Google Drive video",
      link: url,
      image: `https://lh3.googleusercontent.com/d/${FILE_ID}=w1600`,
      video: `https://drive.google.com/uc?export=download&id=${FILE_ID}`,
      aspect: "landscape",
    });
    expect(work?.id).toBe("drive-campaign-reel");
    expect(contentSchema.safeParse({ ...defaultContent, works: work ? [work] : [] }).success).toBe(
      true,
    );
  });

  it("builds an image-only item for a Drive image", () => {
    const work = workFromDrive({
      ...base,
      url: `https://drive.google.com/file/d/${FILE_ID}/view`,
      file: { id: FILE_ID, title: "Poster.png", mimeType: "image/png", kind: "image" },
    });
    expect(work).toMatchObject({
      title: "Poster",
      description: "Google Drive image",
      image: `https://lh3.googleusercontent.com/d/${FILE_ID}=w1600`,
      video: "",
    });
  });

  it("falls back to a video item when the file details could not be read", () => {
    const work = workFromDrive({
      ...base,
      url: `https://drive.google.com/open?id=${FILE_ID}`,
      file: null,
      takenIds: ["drive-google-drive-video"],
    });
    expect(work).toMatchObject({
      id: "drive-google-drive-video-2",
      title: "Google Drive video",
      video: `https://drive.google.com/uc?export=download&id=${FILE_ID}`,
    });
  });

  it("rejects folders, non-media files and non-Drive links", () => {
    expect(
      workFromDrive({
        ...base,
        url: `https://drive.google.com/drive/folders/${FOLDER_ID}`,
        file: null,
      }),
    ).toBeNull();
    expect(
      workFromDrive({
        ...base,
        url: `https://drive.google.com/file/d/${FILE_ID}/view`,
        file: { id: FILE_ID, title: "CV.pdf", mimeType: "application/pdf", kind: "other" },
      }),
    ).toBeNull();
    expect(workFromDrive({ ...base, url: "https://example.com/video", file: null })).toBeNull();
  });
});
