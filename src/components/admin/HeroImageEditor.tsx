import { Loader2, Trash2, Upload } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";

import { uploadMediaFile } from "@/lib/media-upload";

import { adminBtnSecondary, Panel, TextField } from "./fields";

type UploadNotice = { tone: "ok" | "error"; text: string };

export function HeroImageEditor({
  photo,
  initials,
  onChange,
}: {
  photo: string;
  initials: string;
  onChange: (photo: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<UploadNotice | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);

  useEffect(() => {
    setPreviewFailed(false);
  }, [photo]);

  const upload = async (file: File) => {
    setUploading(true);
    setNotice(null);
    try {
      const uploaded = await uploadMediaFile(file, "image", "hero");
      if (!uploaded.ok) {
        setNotice({ tone: "error", text: uploaded.error });
        return;
      }
      onChange(uploaded.url);
      setNotice({ tone: "ok", text: "Hero image uploaded — press Save changes to publish it." });
    } finally {
      setUploading(false);
    }
  };

  const onPickFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void upload(file);
  };

  const removeImage = () => {
    onChange("");
    setNotice({
      tone: "ok",
      text: "Hero image removed — press Save changes to show the monogram card instead.",
    });
  };

  const showPreview = Boolean(photo) && !previewFailed;

  return (
    <Panel
      title="Hero image"
      description="The portrait image shown in the hero section on the home page. Upload a new image or paste an image URL; leave it empty to show the monogram card."
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="relative aspect-[4/5] w-full max-w-[13rem] shrink-0 overflow-hidden rounded-[1.5rem] border border-border bg-ink shadow-soft">
          {showPreview ? (
            <img
              src={photo}
              alt="Hero image preview"
              onError={() => setPreviewFailed(true)}
              className="absolute inset-0 size-full object-cover object-[50%_35%]"
            />
          ) : (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-dots p-4 text-center"
              aria-label="No hero image — monogram card shown instead"
            >
              <span className="font-display text-6xl italic leading-none text-on-ink">
                {initials || "—"}
              </span>
              <span className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-on-ink/65">
                {photo && previewFailed ? "Image couldn't load" : "Monogram card"}
              </span>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              id="hero-image-upload"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
              onChange={onPickFile}
              disabled={uploading}
              className="sr-only"
              aria-label="Choose hero image file"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className={adminBtnSecondary}
            >
              {uploading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="size-4" aria-hidden="true" />
              )}
              {uploading ? "Uploading…" : photo ? "Replace hero image" : "Upload hero image"}
            </button>
            {photo ? (
              <button
                type="button"
                onClick={removeImage}
                disabled={uploading}
                className={adminBtnSecondary}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Remove image
              </button>
            ) : null}
          </div>

          {notice ? (
            <p
              role={notice.tone === "error" ? "alert" : "status"}
              className={`rounded-2xl px-4 py-3 text-sm font-medium ${
                notice.tone === "error"
                  ? "bg-destructive/10 text-destructive"
                  : "bg-brand-soft text-brand"
              }`}
            >
              {notice.text}
            </p>
          ) : null}

          <TextField
            id="personal-photo"
            label="Hero image URL"
            value={photo}
            placeholder="/api/public/media/hero/… or https://…"
            hint="Uploaded images are stored in your portfolio media bucket. You can also paste a full web address."
            onChange={(value) => {
              setNotice(null);
              onChange(value);
            }}
          />
        </div>
      </div>
    </Panel>
  );
}
