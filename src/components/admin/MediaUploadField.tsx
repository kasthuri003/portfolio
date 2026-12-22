import { Loader2, Trash2, Upload } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type ClipboardEvent } from "react";

import { Input } from "@/components/ui/input";
import {
  driveImageUrl,
  driveVideoUrl,
  isDirectDriveUrl,
  parseDriveLink,
  resolveDriveMediaUrl,
  type DriveMediaKind,
} from "@/lib/drive";
import { uploadMediaFile } from "@/lib/media-upload";

import { adminBtnSecondary, adminInputClass, Field } from "./fields";

type UploadNotice = { tone: "ok" | "error"; text: string };

const driveFolderMessage =
  "That's a Google Drive folder link. Open the folder, right-click the file, choose Share → Copy link, and paste that file link instead.";

const driveConvertedMessage =
  "Google Drive link converted to a direct link — press Save changes to publish it.";

const copy = {
  image: {
    accept: "image/png,image/jpeg,image/webp,image/gif,image/avif",
    choose: "Choose cover image file",
    upload: "Upload cover image",
    replace: "Replace cover image",
    remove: "Remove cover image",
    done: "Cover image uploaded — press Save changes to publish it.",
    cleared: "Cover image removed — press Save changes to update the site.",
  },
  video: {
    accept: "video/mp4,video/webm",
    choose: "Choose video file",
    upload: "Upload video",
    replace: "Replace video",
    remove: "Remove video",
    done: "Video uploaded — press Save changes to publish it.",
    cleared: "Video removed — press Save changes to update the site.",
  },
  pdf: {
    accept: "application/pdf",
    choose: "Choose CV file",
    upload: "Upload CV (PDF)",
    replace: "Replace CV",
    remove: "Remove CV",
    done: "CV uploaded — press Save changes to publish it.",
    cleared: "CV removed — press Save changes to update the site.",
  },
} as const;

export interface MediaUploadFieldProps {
  id: string;
  label: string;
  kind: DriveMediaKind;
  value: string;
  onChange: (value: string) => void;
  folder?: string;
  placeholder?: string | undefined;
  hint?: string | undefined;
}

/**
 * A media address field with an upload button. Accepts a site path, a direct web
 * address, or a pasted Google Drive file link (converted to a direct address).
 */
export function MediaUploadField({
  id,
  label,
  kind,
  value,
  onChange,
  folder = "works",
  placeholder,
  hint,
}: MediaUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<UploadNotice | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const text = copy[kind];

  useEffect(() => {
    setPreviewFailed(false);
  }, [value]);

  const change = (next: string) => {
    setNotice(null);
    onChange(next);
  };

  const upload = async (file: File) => {
    setUploading(true);
    setNotice(null);
    try {
      const uploaded = await uploadMediaFile(file, kind, folder);
      if (!uploaded.ok) {
        setNotice({ tone: "error", text: uploaded.error });
        return;
      }
      onChange(uploaded.url);
      setNotice({ tone: "ok", text: text.done });
    } finally {
      setUploading(false);
    }
  };

  const onPickFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void upload(file);
  };

  const removeMedia = () => {
    onChange("");
    setNotice({ tone: "ok", text: text.cleared });
  };

  const convert = (raw: string): boolean => {
    if (isDirectDriveUrl(raw)) return false;
    const link = parseDriveLink(raw);
    if (!link) return false;
    if (link.folder) {
      setNotice({ tone: "error", text: driveFolderMessage });
      return true;
    }
    onChange(kind === "image" ? driveImageUrl(link.id) : driveVideoUrl(link.id));
    setNotice({ tone: "ok", text: driveConvertedMessage });
    return true;
  };

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text").trim();
    if (convert(pasted)) event.preventDefault();
  };

  const onBlur = () => {
    const raw = value.trim();
    if (!raw || isDirectDriveUrl(raw)) return;
    const link = parseDriveLink(raw);
    if (!link) return;
    if (link.folder) {
      convert(raw);
      return;
    }
    if (resolveDriveMediaUrl(raw, kind) !== value) convert(raw);
  };

  const pendingDrive = value && !isDirectDriveUrl(value) ? parseDriveLink(value) : null;
  const driveHint = pendingDrive?.folder
    ? driveFolderMessage
    : pendingDrive
      ? "Google Drive link detected — it will be converted to a direct link when you leave this field."
      : null;
  const showPreview = kind === "image" && Boolean(value) && !previewFailed;

  return (
    <Field label={label} htmlFor={id} hint={hint}>
      <Input
        id={id}
        type="text"
        value={value}
        placeholder={placeholder ?? "https://…"}
        onChange={(event) => change(event.target.value)}
        onPaste={onPaste}
        onBlur={onBlur}
        className={adminInputClass}
      />

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          id={`${id}-file`}
          type="file"
          accept={text.accept}
          onChange={onPickFile}
          disabled={uploading}
          className="sr-only"
          aria-label={text.choose}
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
          {uploading ? "Uploading…" : value ? text.replace : text.upload}
        </button>
        {value ? (
          <button
            type="button"
            onClick={removeMedia}
            disabled={uploading}
            className={adminBtnSecondary}
          >
            <Trash2 className="size-4" aria-hidden="true" />
            {text.remove}
          </button>
        ) : null}
      </div>

      {showPreview ? (
        <div className="mt-3 h-24 w-40 overflow-hidden rounded-xl border border-border bg-surface">
          <img
            src={value}
            alt="Cover image preview"
            onError={() => setPreviewFailed(true)}
            className="size-full object-cover"
          />
        </div>
      ) : null}

      {notice ? (
        <p
          role={notice.tone === "error" ? "alert" : "status"}
          className={`mt-2 rounded-2xl px-4 py-3 text-sm font-medium ${
            notice.tone === "error"
              ? "bg-destructive/10 text-destructive"
              : "bg-brand-soft text-brand"
          }`}
        >
          {notice.text}
        </p>
      ) : null}

      {driveHint && !notice ? (
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{driveHint}</p>
      ) : null}
    </Field>
  );
}
