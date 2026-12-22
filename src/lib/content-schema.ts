import { z } from "zod";

/** Files uploaded through the admin panel are served from this path. */
export const MEDIA_PREFIX = "/api/public/media/";

export const workCategoryIds = [
  "graphic-design",
  "video-editing",
  "promotional",
  "social-media",
] as const;
/** Project track ids used by the built-in content; saved content can add its own. */
export const projectGroupIds = [
  "promotional-design",
  "social-campaigns",
  "video-editing",
  "product-videos",
] as const;
export const certificationTypes = [
  "Academic",
  "Certificate",
  "Workshop",
  "Training",
  "Technical",
] as const;
export const workAspects = ["portrait", "square", "landscape"] as const;

const text = (max = 300) => z.string().trim().max(max, `Keep this under ${max} characters`);
const list = (max = 200) => z.array(text(max)).max(60);

/** "" (hidden), a full web address, or a file on this site. Blocks anything else, e.g. javascript: links. */
const url = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (value) =>
      value === "" ||
      /^https?:\/\//i.test(value) ||
      (value.startsWith("/") && !value.startsWith("//")),
    "Enter a full web address starting with https://",
  );

const email = z
  .string()
  .trim()
  .max(255)
  .refine(
    (value) => value === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    "Enter a valid email address",
  );

const workSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: text(150),
  category: z.enum(workCategoryIds),
  description: text(1000),
  /** Only tools actually used for this piece. */
  tools: list(60),
  /** A TikTok, Instagram or YouTube share link; the site embeds it. */
  link: url,
  /** An image (also used as the cover of a video or link). */
  image: url,
  /** A video file (mp4 / webm). */
  video: url,
  aspect: z.enum(workAspects),
  /** Set to also feature this piece under that project track on the Projects page. */
  project: text(80),
});

export const projectGroupSchema = z.object({
  id: z.string().trim().min(1, "Project tracks need an id").max(80),
  title: text(150),
  category: z.enum(workCategoryIds),
  description: text(1000),
  /** Creative skills this track draws on (matched by name against `creativeSkills`). */
  skills: list(80),
  /** Services this track draws on (matched by name against `services`). */
  services: list(80),
});

export const contentSchema = z.object({
  personal: z.object({
    name: text(100),
    initials: text(4),
    title: text(200),
    roles: list(80),
    location: text(120),
    headline: z.tuple([text(120), text(120)]),
    intro: text(1000),
    photo: url,
    cvUrl: url,
  }),
  contact: z.object({
    email,
    phone: text(40),
    linkedin: url,
    behance: url,
    instagram: url,
    tiktok: url,
  }),
  about: z.object({
    paragraphs: z.array(text(1500)).max(12),
    highlights: z.array(z.object({ label: text(80), items: list() })).max(12),
  }),
  creativeSkills: z
    .array(z.object({ name: text(80), summary: text(300), tools: list(60), areas: list() }))
    .max(12),
  technicalSkills: z.object({ name: text(80), summary: text(400), items: list(60) }),
  experience: z
    .array(
      z.object({
        company: text(120),
        position: text(160),
        period: text(80),
        responsibilities: list(),
        tools: list(60),
        /** ids of works made in this role; shown as "Related work". */
        workIds: list(80),
      }),
    )
    .max(30),
  education: z
    .array(
      z.object({
        qualification: text(200),
        institution: text(160),
        period: text(80),
        result: text(120),
        notes: text(1000),
      }),
    )
    .max(30),
  certifications: z
    .array(
      z.object({
        title: text(200),
        issuer: text(160),
        date: text(80),
        type: z.enum(certificationTypes),
        url,
      }),
    )
    .max(60),
  services: z.array(z.object({ name: text(80), description: text(400), items: list() })).max(12),
  projectGroups: z.array(projectGroupSchema).max(30),
  works: z.array(workSchema).max(200),
});

export type SiteContent = z.infer<typeof contentSchema>;
export type WorkItem = SiteContent["works"][number];
export type WorkCategory = WorkItem["category"];
export type ProjectGroup = z.infer<typeof projectGroupSchema>;
export type ProjectGroupId = ProjectGroup["id"];
export type Experience = SiteContent["experience"][number];
export type Education = SiteContent["education"][number];
export type Certification = SiteContent["certifications"][number];

/** Saved content laid over the built-in content; anything unusable falls back to the built-in content. */
export function mergeContent(saved: unknown, defaults: SiteContent): SiteContent {
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) return defaults;
  const parsed = contentSchema.safeParse({ ...defaults, ...saved });
  return parsed.success ? parsed.data : defaults;
}
