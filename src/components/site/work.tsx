import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, ExternalLink, ImagePlus, Play } from "lucide-react";
import { useRef, useState } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { workCategories, type WorkCategory, type WorkItem } from "@/data/portfolio";
import { parseSocialLink } from "@/lib/social-embed";
import { getSocialPreview } from "@/lib/social.functions";
import { cn } from "@/lib/utils";

import { Chip } from "./ui";

export function categoryLabel(category: WorkCategory) {
  return workCategories.find((entry) => entry.id === category)?.label ?? category;
}

export const aspectClass = {
  portrait: "aspect-[4/5]",
  square: "aspect-square",
  landscape: "aspect-[4/3]",
} as const;

/** Works out how to show a piece: image, video file, or an embedded TikTok / Instagram / YouTube link. */
function useWorkMedia(item: WorkItem) {
  const social = item.link ? parseSocialLink(item.link) : null;
  const lookup = useServerFn(getSocialPreview);
  const preview = useQuery({
    queryKey: ["social-preview", item.link],
    queryFn: () => lookup({ data: { url: item.link } }),
    enabled: Boolean(social),
    staleTime: 30 * 60_000,
    retry: false,
  });
  const embedUrl = social?.embedUrl ?? preview.data?.embedUrl ?? null;
  return {
    social,
    embedUrl,
    cover: item.image || preview.data?.thumbnail || null,
    loading: preview.isLoading,
    playable: Boolean(item.video || social),
  };
}

/** Fills its (relative) parent with the preview of a piece of work. */
export function WorkMedia({ item }: { item: WorkItem }) {
  const { social, cover, playable } = useWorkMedia(item);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [coverFailed, setCoverFailed] = useState(false);
  const showCover = Boolean(cover) && !coverFailed;

  return (
    <div
      className="absolute inset-0 overflow-hidden bg-ink"
      onMouseEnter={() => void videoRef.current?.play().catch(() => undefined)}
      onMouseLeave={() => videoRef.current?.pause()}
    >
      {item.video ? (
        <video
          ref={videoRef}
          src={item.video}
          {...(cover ? { poster: cover } : {})}
          muted
          loop
          playsInline
          preload="none"
          className="size-full object-cover transition duration-700 group-hover:scale-105"
        />
      ) : showCover ? (
        <img
          src={cover ?? undefined}
          alt={item.title}
          loading="lazy"
          onError={() => setCoverFailed(true)}
          className="size-full object-cover transition duration-700 group-hover:scale-105"
        />
      ) : (
        <div className="relative flex size-full flex-col items-center justify-center gap-2 p-6 text-center text-on-ink">
          <span aria-hidden="true" className="absolute inset-0 bg-dots opacity-30" />
          <span className="relative font-display text-4xl italic">
            {social?.label ?? "Preview"}
          </span>
          <span className="relative font-mono text-[0.62rem] font-medium uppercase tracking-[0.2em] text-on-ink/70">
            {categoryLabel(item.category)}
          </span>
        </div>
      )}
      {playable ? (
        <span className="pointer-events-none absolute right-4 top-4 flex size-10 items-center justify-center rounded-full border border-white/15 bg-black/45 text-on-ink backdrop-blur-sm">
          <Play className="size-4 fill-current" aria-hidden="true" />
        </span>
      ) : null}
    </div>
  );
}

/** Each category gets its own poster-like empty frame. */
const slotTone: Record<WorkCategory, { frame: string; note: string }> = {
  "graphic-design": {
    frame: "border-brand/25 bg-brand-soft text-brand",
    note: "text-foreground/70",
  },
  "video-editing": {
    frame: "border-white/10 bg-ink text-on-ink",
    note: "text-on-ink/70",
  },
  promotional: {
    frame: "border-sun/50 bg-sun text-[oklch(0.215_0.02_58)]",
    note: "opacity-70",
  },
  "social-media": {
    frame: "border-foreground/10 bg-card text-foreground",
    note: "text-muted-foreground",
  },
};

/** An honest empty slot: shown where real work has not been added yet. */
export function WorkSlot({
  category,
  aspect = "landscape",
  className,
}: {
  category: WorkCategory;
  aspect?: keyof typeof aspectClass;
  className?: string;
}) {
  const tone = slotTone[category];
  return (
    <div
      className={cn(
        "shine relative flex flex-col items-center justify-center gap-3 overflow-hidden rounded-[1.35rem] border p-6 text-center",
        tone.frame,
        aspectClass[aspect],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-hatch opacity-70"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-3 overflow-hidden whitespace-nowrap text-center font-display text-[clamp(3.5rem,12vw,5.5rem)] italic leading-none opacity-10"
      >
        {categoryLabel(category)}
      </span>
      <span className="relative flex size-11 items-center justify-center rounded-full bg-background/70 text-current shadow-soft backdrop-blur">
        <ImagePlus className="size-5" aria-hidden="true" />
      </span>
      <p className="relative font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em]">
        {categoryLabel(category)}
      </p>
      <p className={cn("relative text-xs", tone.note)}>Work samples coming soon</p>
    </div>
  );
}

function LightboxBody({ item }: { item: WorkItem }) {
  const { social, embedUrl, loading } = useWorkMedia(item);
  const portrait = (social?.aspect ?? "landscape") === "portrait";

  return (
    <div className="grid max-h-[92vh] overflow-y-auto bg-card md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="relative flex min-h-[40vh] items-center justify-center bg-ink p-4 sm:p-6">
        {item.video ? (
          <video
            src={item.video}
            {...(item.image ? { poster: item.image } : {})}
            controls
            autoPlay
            playsInline
            className="max-h-[80vh] w-full rounded-xl"
          />
        ) : embedUrl ? (
          <iframe
            src={embedUrl}
            title={item.title}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            className={cn(
              "rounded-xl border-0 bg-black",
              portrait ? "aspect-[9/16] h-[min(78vh,720px)] max-w-full" : "aspect-video w-full",
            )}
          />
        ) : item.image ? (
          <img
            src={item.image}
            alt={item.title}
            className="max-h-[82vh] w-full rounded-xl object-contain"
          />
        ) : (
          <p className="px-6 text-center text-sm text-on-ink/80">
            {loading ? "Loading preview…" : "A preview is not available for this piece."}
          </p>
        )}
      </div>
      <div className="flex flex-col p-6 sm:p-8">
        <p className="mb-3 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-brand">
          {categoryLabel(item.category)}
        </p>
        <DialogTitle className="font-display text-3xl font-medium leading-[1.05] tracking-tight">
          {item.title}
        </DialogTitle>
        <DialogDescription className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {item.description}
        </DialogDescription>
        {item.tools.length > 0 ? (
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tools used">
            {item.tools.map((tool) => (
              <li key={tool}>
                <Chip>{tool}</Chip>
              </li>
            ))}
          </ul>
        ) : null}
        {item.link ? (
          <a
            href={item.link}
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex items-center gap-2 self-start rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition duration-300 hover:-translate-y-0.5 hover:shadow-lift"
          >
            {social ? `Open on ${social.label}` : "Open link"}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        ) : null}
        <p className="mt-auto hidden items-center gap-2 pt-8 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground md:flex">
          <ExternalLink className="size-3" aria-hidden="true" />
          Press Esc to close
        </p>
      </div>
    </div>
  );
}

/** Full-screen viewer for one piece of work. Pass null to close it. */
export function WorkLightbox({ item, onClose }: { item: WorkItem | null; onClose: () => void }) {
  return (
    <Dialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[calc(100vw-1.5rem)] max-w-5xl gap-0 overflow-hidden rounded-3xl border-foreground/10 p-0 sm:rounded-3xl">
        {item ? <LightboxBody item={item} /> : null}
      </DialogContent>
    </Dialog>
  );
}
