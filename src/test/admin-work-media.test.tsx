import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { defaultContent } from "@/data/portfolio";
import type { SiteContent } from "@/lib/content-schema";
import type { DriveFileInfo } from "@/lib/drive";

const { upload, save, getDrivePreview } = vi.hoisted(() => ({
  upload: vi.fn(
    async (
      _path: string,
      _file: File,
      _options: { contentType: string; upsert: boolean },
    ): Promise<{ error: null | { message: string } }> => ({ error: null }),
  ),
  save: vi.fn(async ({ data }: { data: SiteContent }) => ({ ok: true as const, content: data })),
  getDrivePreview: vi.fn(
    async ({ data }: { data: { url: string } }): Promise<DriveFileInfo | null> => {
      if (data.url.includes("1ImageAbCdEfGhIjKlMnOpQrStUvWxYz")) {
        return {
          id: "1ImageAbCdEfGhIjKlMnOpQrStUvWxYz",
          title: "Poster.png",
          mimeType: "image/png",
          kind: "image",
        };
      }
      return {
        id: "1VideoAbCdEfGhIjKlMnOpQrStUvWxYz",
        title: "Campaign reel.mp4",
        mimeType: "video/mp4",
        kind: "video",
      };
    },
  ),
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
vi.mock("@/lib/social.functions", () => ({
  getSocialPreview: vi.fn(async () => null),
  getTikTokPreview: vi.fn(async () => ({ id: null, thumbnail: null, title: null })),
}));
vi.mock("@/lib/drive.functions", () => ({
  getDrivePreview: (input: { data: { url: string } }) => getDrivePreview(input),
}));
vi.mock("@/lib/contact-admin.functions", () => ({
  listContactMessages: async () => ({ ok: true, messages: [] }),
  deleteContactMessage: async () => ({ ok: true }),
}));

import { AdminPanel } from "@/components/admin/AdminPanel";

const VIDEO_ID = "1VideoAbCdEfGhIjKlMnOpQrStUvWxYz";
const IMAGE_ID = "1ImageAbCdEfGhIjKlMnOpQrStUvWxYz";
const FOLDER_ID = "1FolderAbCdEfGhIjKlMnOpQrStUvWx";

function openPortfolioTab() {
  const tab = screen.getByRole("tab", { name: "Portfolio" });
  fireEvent.mouseDown(tab, { button: 0 });
  fireEvent.click(tab);
}

function renderPanel() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AdminPanel initial={defaultContent} email="owner@example.com" onSignOut={() => undefined} />
    </QueryClientProvider>,
  );
}

describe("Admin work media fields", () => {
  beforeEach(() => {
    upload.mockClear();
    save.mockClear();
    getDrivePreview.mockClear();
  });

  it("uploads a cover image and a video for a work item and saves their media paths", async () => {
    renderPanel();
    openPortfolioTab();
    fireEvent.click(await screen.findByRole("button", { name: "Add work manually" }));

    const coverField = screen.getByLabelText("Cover image URL") as HTMLInputElement;
    expect(coverField).toBeInTheDocument();

    const imageFile = new File(["image-bytes"], "cover.png", { type: "image/png" });
    fireEvent.change(screen.getByLabelText("Choose cover image file"), {
      target: { files: [imageFile] },
    });

    await waitFor(() => expect(upload).toHaveBeenCalledTimes(1));
    const [imagePath, uploadedImage, imageOptions] = upload.mock.calls[0] as unknown as [
      string,
      File,
      { contentType: string },
    ];
    expect(imagePath).toMatch(/^works\/[a-z0-9-]+\.png$/);
    expect(uploadedImage).toBe(imageFile);
    expect(imageOptions.contentType).toBe("image/png");
    await waitFor(() => expect(coverField.value).toBe(`/api/public/media/${imagePath}`));
    expect(screen.getByText(/Cover image uploaded/i)).toBeInTheDocument();

    const videoFile = new File(["video-bytes"], "reel.mp4", { type: "video/mp4" });
    fireEvent.change(screen.getByLabelText("Choose video file"), {
      target: { files: [videoFile] },
    });

    await waitFor(() => expect(upload).toHaveBeenCalledTimes(2));
    const [videoPath, uploadedVideo, videoOptions] = upload.mock.calls[1] as unknown as [
      string,
      File,
      { contentType: string },
    ];
    expect(videoPath).toMatch(/^works\/[a-z0-9-]+\.mp4$/);
    expect(uploadedVideo).toBe(videoFile);
    expect(videoOptions.contentType).toBe("video/mp4");
    const videoField = screen.getByLabelText("Video file URL") as HTMLInputElement;
    await waitFor(() => expect(videoField.value).toBe(`/api/public/media/${videoPath}`));
    expect(screen.getByText(/Video uploaded/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const saved = save.mock.calls[0]?.[0].data as SiteContent;
    expect(saved.works[0]).toMatchObject({
      image: `/api/public/media/${imagePath}`,
      video: `/api/public/media/${videoPath}`,
    });
  });

  it("rejects wrong file types and keeps the field unchanged", async () => {
    renderPanel();
    openPortfolioTab();
    fireEvent.click(await screen.findByRole("button", { name: "Add work manually" }));

    const badVideo = new File(["text"], "notes.txt", { type: "text/plain" });
    fireEvent.change(screen.getByLabelText("Choose video file"), {
      target: { files: [badVideo] },
    });

    expect(await screen.findByText("Choose an MP4 or WebM video.")).toBeInTheDocument();
    expect(upload).not.toHaveBeenCalled();
    expect((screen.getByLabelText("Video file URL") as HTMLInputElement).value).toBe("");
  });

  it("converts pasted Google Drive links into direct cover and video addresses", async () => {
    renderPanel();
    openPortfolioTab();
    fireEvent.click(await screen.findByRole("button", { name: "Add work manually" }));

    const driveLink = `https://drive.google.com/file/d/${VIDEO_ID}/view?usp=sharing`;
    const coverField = screen.getByLabelText("Cover image URL") as HTMLInputElement;
    fireEvent.paste(coverField, { clipboardData: { getData: () => driveLink } });
    await waitFor(() =>
      expect(coverField.value).toBe(`https://lh3.googleusercontent.com/d/${VIDEO_ID}=w1600`),
    );
    expect(screen.getByText(/Google Drive link converted/i)).toBeInTheDocument();

    const videoField = screen.getByLabelText("Video file URL") as HTMLInputElement;
    fireEvent.change(videoField, { target: { value: driveLink } });
    expect(videoField.value).toBe(driveLink);
    expect(screen.getByText(/Google Drive link detected/i)).toBeInTheDocument();
    fireEvent.blur(videoField);
    await waitFor(() =>
      expect(videoField.value).toBe(`https://drive.google.com/uc?export=download&id=${VIDEO_ID}`),
    );
    expect(screen.queryByText(/Google Drive link detected/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const saved = save.mock.calls[0]?.[0].data as SiteContent;
    expect(saved.works[0]).toMatchObject({
      image: `https://lh3.googleusercontent.com/d/${VIDEO_ID}=w1600`,
      video: `https://drive.google.com/uc?export=download&id=${VIDEO_ID}`,
    });
  });

  it("explains that Google Drive folder links can't be used", async () => {
    renderPanel();
    openPortfolioTab();
    fireEvent.click(await screen.findByRole("button", { name: "Add work manually" }));

    const coverField = screen.getByLabelText("Cover image URL") as HTMLInputElement;
    const folderLink = `https://drive.google.com/drive/folders/${FOLDER_ID}`;
    fireEvent.change(coverField, { target: { value: folderLink } });
    fireEvent.blur(coverField);

    expect(await screen.findByText(/That's a Google Drive folder link/i)).toBeInTheDocument();
    expect(coverField.value).toBe(folderLink);
  });

  it("imports Google Drive video and image links and rejects folder links", async () => {
    renderPanel();
    openPortfolioTab();
    await screen.findByLabelText("Video links");

    fireEvent.change(screen.getByLabelText("Add to project"), {
      target: { value: "video-editing" },
    });
    fireEvent.change(screen.getByLabelText("Video links"), {
      target: {
        value: [
          `https://drive.google.com/file/d/${VIDEO_ID}/view?usp=sharing`,
          `https://drive.google.com/open?id=${IMAGE_ID}`,
          `https://drive.google.com/drive/folders/${FOLDER_ID}`,
        ].join("\n"),
      },
    });
    fireEvent.click(screen.getByRole("button", { name: /Fetch & add/i }));

    const notice = await screen.findByText(/Added 2 items to Video Editing Projects/i);
    expect(notice).toBeInTheDocument();
    expect(notice.textContent).toMatch(/Couldn't add 1 link/i);
    expect(notice.textContent).toMatch(/Anyone with the link/i);
    await waitFor(() => expect(getDrivePreview).toHaveBeenCalledTimes(2));

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const saved = save.mock.calls[0]?.[0].data as SiteContent;
    expect(saved.works).toHaveLength(2);
    expect(saved.works[0]).toMatchObject({
      title: "Campaign reel",
      category: "video-editing",
      project: "video-editing",
      link: `https://drive.google.com/file/d/${VIDEO_ID}/view?usp=sharing`,
      image: `https://lh3.googleusercontent.com/d/${VIDEO_ID}=w1600`,
      video: `https://drive.google.com/uc?export=download&id=${VIDEO_ID}`,
      aspect: "landscape",
    });
    expect(saved.works[1]).toMatchObject({
      title: "Poster",
      description: "Google Drive image",
      project: "video-editing",
      image: `https://lh3.googleusercontent.com/d/${IMAGE_ID}=w1600`,
      video: "",
    });
  });
});
