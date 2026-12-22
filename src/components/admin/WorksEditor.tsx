import { ChevronDown, ChevronUp, Loader2, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { workCategories } from "@/data/portfolio";
import {
  createEmptyWork,
  parseLinkLines,
  workFromDrive,
  workFromSocial,
} from "@/lib/admin-helpers";
import type { ProjectGroup, ProjectGroupId, WorkCategory, WorkItem } from "@/lib/content-schema";
import { parseDriveLink, type DriveFileInfo } from "@/lib/drive";
import { parseSocialLink } from "@/lib/social-embed";
import type { SocialPreview } from "@/lib/social-preview";

import {
  adminBtnPrimary,
  adminBtnSecondary,
  adminDangerBtn,
  adminIconBtn,
  adminTextareaClass,
  Field,
  ListField,
  Panel,
  SelectField,
  TextAreaField,
  TextField,
} from "./fields";
import { MediaUploadField } from "./MediaUploadField";

const aspectOptions: { value: string; label: string }[] = [
  { value: "portrait", label: "Portrait (4:5)" },
  { value: "square", label: "Square (1:1)" },
  { value: "landscape", label: "Landscape (4:3)" },
];

const categoryLabel = (category: WorkCategory) =>
  workCategories.find((entry) => entry.id === category)?.label ?? category;

const projectLabel = (project: WorkItem["project"], projectGroups: ProjectGroup[]) =>
  projectGroups.find((group) => group.id === project)?.title ?? null;

type ImportNotice = { tone: "ok" | "error" | "mixed"; text: string };

function WorkFields({
  work,
  projectGroups,
  onChange,
}: {
  work: WorkItem;
  projectGroups: ProjectGroup[];
  onChange: (patch: Partial<WorkItem>) => void;
}) {
  const embed = work.link ? parseSocialLink(work.link) : null;
  const base = `work-${work.id}`;
  const portrait = (embed?.aspect ?? "portrait") === "portrait";

  return (
    <div className="space-y-5 border-t border-border bg-card p-4 sm:p-5">
      {embed?.embedUrl ? (
        <div className="flex justify-center rounded-2xl bg-ink p-4">
          <iframe
            src={embed.embedUrl}
            title={`Preview of ${work.title || "work"}`}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            className={
              portrait
                ? "aspect-[9/16] h-72 max-w-full rounded-xl border-0 bg-black"
                : "aspect-video w-full max-w-md rounded-xl border-0 bg-black"
            }
          />
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id={`${base}-title`}
          label="Title"
          value={work.title}
          placeholder="e.g. Product launch reel"
          onChange={(value) => onChange({ title: value })}
        />
        <TextField
          id={`${base}-link`}
          label="TikTok / Instagram / YouTube link"
          value={work.link}
          placeholder="https://…"
          hint={
            embed
              ? `${embed.label} link detected — it embeds on the site automatically.`
              : "Paste a TikTok, Instagram or YouTube link to embed it."
          }
          onChange={(value) => onChange({ link: value })}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <SelectField
          id={`${base}-category`}
          label="Category"
          value={work.category}
          options={workCategories.map((category) => ({
            value: category.id,
            label: category.label,
          }))}
          onChange={(value) => onChange({ category: value as WorkCategory })}
        />
        <SelectField
          id={`${base}-project`}
          label="Project"
          value={work.project}
          options={[
            { value: "", label: "Gallery only (no project)" },
            ...projectGroups.map((group) => ({ value: group.id, label: group.title })),
          ]}
          onChange={(value) => onChange({ project: value as ProjectGroupId | "" })}
        />
        <SelectField
          id={`${base}-aspect`}
          label="Aspect ratio"
          value={work.aspect}
          options={aspectOptions}
          onChange={(value) => onChange({ aspect: value as WorkItem["aspect"] })}
        />
      </div>

      <TextAreaField
        id={`${base}-description`}
        label="Description"
        rows={3}
        value={work.description}
        placeholder="A sentence about this piece."
        onChange={(value) => onChange({ description: value })}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <MediaUploadField
          id={`${base}-image`}
          label="Cover image URL"
          kind="image"
          value={work.image}
          placeholder="https://… or a Google Drive file link"
          hint="Optional. Upload an image, paste an image URL, or paste a Google Drive file link. TikTok and Instagram links get a live cover automatically."
          onChange={(value) => onChange({ image: value })}
        />
        <MediaUploadField
          id={`${base}-video`}
          label="Video file URL"
          kind="video"
          value={work.video}
          placeholder="https://…mp4 or a Google Drive file link"
          hint="Optional. Upload an MP4 or WebM, paste a direct video URL, or paste a Google Drive file link. Very large Drive videos may not stream — upload those instead."
          onChange={(value) => onChange({ video: value })}
        />
      </div>

      <ListField
        label="Tools"
        items={work.tools}
        addLabel="Add tool"
        placeholder="e.g. CapCut"
        onChange={(items) => onChange({ tools: items })}
      />

      <p className="text-xs text-muted-foreground">
        Item ID: <code className="rounded bg-surface px-1.5 py-0.5">{work.id}</code> · appears on
        the site after you press Save changes.
      </p>
    </div>
  );
}

export function WorksEditor({
  works,
  projectGroups,
  onChange,
}: {
  works: WorkItem[];
  projectGroups: ProjectGroup[];
  onChange: (works: WorkItem[]) => void;
}) {
  const defaultProject =
    projectGroups.find((group) => group.id === "video-editing") ?? projectGroups[0] ?? null;
  const [importProject, setImportProject] = useState<ProjectGroupId | "">(defaultProject?.id ?? "");
  const [importCategory, setImportCategory] = useState<WorkCategory>(
    defaultProject?.category ?? "video-editing",
  );
  const [importLinks, setImportLinks] = useState("");
  const [importing, setImporting] = useState(false);
  const [importNotice, setImportNotice] = useState<ImportNotice | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const changeImportProject = (value: string) => {
    const next = value as ProjectGroupId | "";
    setImportProject(next);
    const group = projectGroups.find((entry) => entry.id === next);
    if (group) setImportCategory(group.category);
  };

  const onImport = async () => {
    if (importing) return;
    const urls = parseLinkLines(importLinks);
    if (urls.length === 0) {
      setImportNotice({
        tone: "error",
        text: "Paste at least one TikTok, Instagram, YouTube or Google Drive link first.",
      });
      return;
    }

    setImporting(true);
    setImportNotice(null);
    const taken = new Set(works.map((work) => work.id));
    const created: WorkItem[] = [];
    const failed: string[] = [];
    let driveCount = 0;

    try {
      const { getSocialPreview } = await import("@/lib/social.functions");
      for (const url of urls) {
        const social = parseSocialLink(url);
        const drive = parseDriveLink(url);
        if (!social && !drive) {
          failed.push(url);
          continue;
        }

        let item: WorkItem | null = null;
        if (social) {
          let preview: SocialPreview | null = null;
          try {
            preview = await getSocialPreview({ data: { url } });
          } catch {
            preview = null;
          }
          item = workFromSocial({
            url,
            preview,
            project: importProject,
            category: importCategory,
            takenIds: taken,
          });
        } else if (drive && !drive.folder) {
          let file: DriveFileInfo | null = null;
          try {
            const { getDrivePreview } = await import("@/lib/drive.functions");
            file = await getDrivePreview({ data: { url } });
          } catch {
            file = null;
          }
          item = workFromDrive({
            url,
            file,
            project: importProject,
            category: importCategory,
            takenIds: taken,
          });
          if (item) driveCount += 1;
        }

        if (!item) {
          failed.push(url);
          continue;
        }
        taken.add(item.id);
        created.push(item);
      }
    } catch {
      setImporting(false);
      setImportNotice({
        tone: "error",
        text: "Fetching links isn't available right now. Please try again or add the work manually.",
      });
      return;
    }

    setImporting(false);
    if (created.length > 0) {
      onChange([...works, ...created]);
      setExpandedId(created[0]?.id ?? null);
      setImportLinks("");
    }

    const destination = importProject
      ? (projectLabel(importProject, projectGroups) ?? "the gallery")
      : "the portfolio gallery";
    const parts: string[] = [];
    if (created.length > 0) {
      parts.push(
        `Added ${created.length} item${created.length === 1 ? "" : "s"} to ${destination}. Review the details below, then press Save changes to publish.`,
      );
    }
    if (driveCount > 0) {
      parts.push(
        "For Google Drive files, make sure each file is shared with “Anyone with the link” so visitors can load it.",
      );
    }
    if (failed.length > 0) {
      parts.push(
        `Couldn't add ${failed.length} link${failed.length === 1 ? "" : "s"}: ${failed.join(", ")}. Use TikTok, Instagram or YouTube links, or Google Drive links to a single image or video file (folders, PDFs and docs aren't supported).`,
      );
    }
    setImportNotice({ tone: failed.length === 0 ? "ok" : "mixed", text: parts.join(" ") });
  };

  const addManual = () => {
    const item = createEmptyWork(works.map((work) => work.id));
    onChange([...works, item]);
    setExpandedId(item.id);
    setImportNotice(null);
  };

  const updateWork = (id: string, patch: Partial<WorkItem>) => {
    onChange(works.map((work) => (work.id === id ? { ...work, ...patch } : work)));
  };

  const removeWork = (id: string) => {
    onChange(works.filter((work) => work.id !== id));
    if (expandedId === id) setExpandedId(null);
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    const item = works[index];
    const swap = works[target];
    if (!item || !swap) return;
    const next = [...works];
    next[index] = swap;
    next[target] = item;
    onChange(next);
  };

  return (
    <div className="space-y-6">
      <Panel
        title="Add projects from TikTok, Instagram, YouTube or Google Drive"
        description="Paste one or more links. We'll fetch the title, creator and cover where possible and add each one as a portfolio item in the project you choose. Google Drive files must be shared with “Anyone with the link”."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField
            id="import-project"
            label="Add to project"
            value={importProject}
            options={[
              { value: "", label: "Portfolio gallery only (no project)" },
              ...projectGroups.map((group) => ({ value: group.id, label: group.title })),
            ]}
            hint="Project items appear on the Projects page."
            onChange={changeImportProject}
          />
          <SelectField
            id="import-category"
            label="Category"
            value={importCategory}
            options={workCategories.map((category) => ({
              value: category.id,
              label: category.label,
            }))}
            hint="Chooses which Portfolio filter the item appears under."
            onChange={(value) => setImportCategory(value as WorkCategory)}
          />
        </div>

        <Field
          label="Video links"
          htmlFor="import-links"
          hint="One link per line. TikTok, Instagram, YouTube and Google Drive file links work. Short TikTok share links (vm.tiktok.com or vt.tiktok.com) work too."
        >
          <textarea
            id="import-links"
            rows={4}
            value={importLinks}
            onChange={(event) => setImportLinks(event.target.value)}
            placeholder={
              "https://www.tiktok.com/@creator/video/…\nhttps://www.instagram.com/reel/…\nhttps://drive.google.com/file/d/…/view"
            }
            className={adminTextareaClass}
          />
        </Field>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void onImport()}
            disabled={importing || importLinks.trim().length === 0}
            className={adminBtnPrimary}
          >
            {importing ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="size-4" aria-hidden="true" />
            )}
            {importing ? "Fetching links…" : "Fetch & add"}
          </button>
          <p className="text-xs text-muted-foreground">
            Nothing goes live until you press Save changes.
          </p>
        </div>

        {importNotice ? (
          <p
            role={importNotice.tone === "error" ? "alert" : "status"}
            className={`rounded-2xl px-4 py-3 text-sm font-medium ${
              importNotice.tone === "error"
                ? "bg-destructive/10 text-destructive"
                : importNotice.tone === "mixed"
                  ? "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                  : "bg-brand-soft text-brand"
            }`}
          >
            {importNotice.text}
          </p>
        ) : null}
      </Panel>

      <Panel
        title={`Work items (${works.length})`}
        description="Everything in the Portfolio gallery. Items assigned to a project also appear on the Projects page."
        actions={
          <button type="button" onClick={addManual} className={adminBtnSecondary}>
            <Plus className="size-4" aria-hidden="true" />
            Add work manually
          </button>
        }
      >
        {works.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-input px-4 py-6 text-center text-sm text-muted-foreground">
            No work added yet. Paste a TikTok or Instagram link above, or add a piece manually.
          </p>
        ) : (
          <ul className="space-y-3">
            {works.map((work, index) => {
              const open = expandedId === work.id;
              const group = projectLabel(work.project, projectGroups);
              const label = work.title || "Untitled work";
              return (
                <li
                  key={work.id}
                  className="overflow-hidden rounded-2xl border border-border bg-surface/60"
                >
                  <div className="flex items-center gap-2 p-2.5 sm:p-3">
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setExpandedId(open ? null : work.id)}
                      className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-1.5 py-1 text-left"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-card text-xs font-semibold text-muted-foreground">
                        {index + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{label}</span>
                        <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                          {categoryLabel(work.category)}
                          {group ? ` · ${group}` : " · Gallery only"}
                        </span>
                      </span>
                      {open ? (
                        <ChevronUp
                          className="size-4 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                      ) : (
                        <ChevronDown
                          className="size-4 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${label} up`}
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                      className={adminIconBtn}
                    >
                      <ChevronUp className="size-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${label} down`}
                      disabled={index === works.length - 1}
                      onClick={() => move(index, 1)}
                      className={adminIconBtn}
                    >
                      <ChevronDown className="size-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${label}`}
                      onClick={() => removeWork(work.id)}
                      className={adminDangerBtn}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                  {open ? (
                    <WorkFields
                      work={work}
                      projectGroups={projectGroups}
                      onChange={(patch) => updateWork(work.id, patch)}
                    />
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}
