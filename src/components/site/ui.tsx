import { Asterisk } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

export const btnPrimary =
  "shine group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-soft transition-[transform,box-shadow,background-color,color] duration-500 ease-lux hover:-translate-y-0.5 hover:shadow-lift active:translate-y-0 active:scale-[0.97]";
export const btnOutline =
  "group inline-flex h-12 items-center justify-center gap-2 rounded-full border border-foreground/15 bg-card/60 px-6 text-sm font-semibold text-foreground backdrop-blur transition-[transform,box-shadow,border-color,background-color,color] duration-500 ease-lux hover:-translate-y-0.5 hover:border-foreground/40 hover:bg-card hover:shadow-soft active:translate-y-0 active:scale-[0.97]";

/** Moves the `.spotlight` glow to the pointer position. Attach to `onPointerMove`. */
export function trackSpotlight(event: ReactPointerEvent<HTMLElement>) {
  if (event.pointerType === "touch") return;
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  el.style.setProperty("--my", `${event.clientY - rect.top}px`);
}

export type RevealVariant = "up" | "fade" | "left" | "right" | "scale" | "blur";

/** Reveals its children once, when they scroll into view. */
export function Reveal({
  children,
  className,
  delay = 0,
  variant = "up",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  variant?: RevealVariant;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -32px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "reveal",
        variant !== "up" && `reveal-${variant}`,
        visible && "is-visible",
        className,
      )}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}

export function Section({
  id,
  tone = "plain",
  className,
  spotlight = false,
  children,
}: {
  id: string;
  tone?: "plain" | "surface" | "ink";
  className?: string;
  spotlight?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      onPointerMove={spotlight ? trackSpotlight : undefined}
      className={cn(
        "relative isolate py-20 md:py-28",
        tone === "surface" && "bg-surface",
        tone === "ink" && "bg-ink text-on-ink",
        spotlight && "spotlight",
        className,
      )}
    >
      {tone === "ink" ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 bg-grid opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_85%)]" />
          <div className="drift absolute -right-32 -top-32 size-[30rem] rounded-full bg-coral/15 blur-3xl" />
          <div className="drift absolute -bottom-40 -left-24 size-[26rem] rounded-full bg-sun/10 blur-3xl [animation-delay:-7s]" />
        </div>
      ) : null}
      <div className="relative mx-auto w-full max-w-6xl px-5 sm:px-8">{children}</div>
    </section>
  );
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  accent,
  lead,
  index,
  inverse = false,
  center = false,
}: {
  id: string;
  eyebrow: string;
  title: string;
  accent?: string;
  lead?: string;
  index?: string;
  inverse?: boolean;
  center?: boolean;
}) {
  return (
    <Reveal className={cn("mb-12 max-w-3xl md:mb-16", center && "mx-auto text-center")}>
      <p
        className={cn(
          "flex items-center gap-3 font-mono text-[0.68rem] font-medium uppercase tracking-[0.26em]",
          inverse ? "text-on-ink/65" : "text-muted-foreground",
          center && "justify-center",
        )}
      >
        {index ? (
          <>
            <span className={cn("font-semibold", inverse ? "text-coral" : "text-brand")}>
              {index}
            </span>
            <span
              aria-hidden="true"
              className={cn("line-grow h-px w-8", inverse ? "bg-on-ink/25" : "bg-border")}
            />
          </>
        ) : (
          <span aria-hidden="true" className="size-1.5 rounded-full bg-coral" />
        )}
        {eyebrow}
      </p>
      <h2
        id={`${id}-title`}
        className={cn(
          "mt-5 text-balance font-display text-[clamp(2.3rem,5.2vw,3.9rem)] font-medium leading-[0.98] tracking-[-0.025em]",
          inverse ? "text-on-ink" : "text-foreground",
        )}
      >
        {title}
        {accent ? (
          <>
            {" "}
            <span className={cn("italic", inverse ? "text-coral" : "text-brand")}>{accent}</span>
          </>
        ) : null}
      </h2>
      {lead ? (
        <p
          className={cn(
            "mt-5 max-w-xl text-base leading-relaxed sm:text-lg",
            inverse ? "text-on-ink/70" : "text-muted-foreground",
            center && "mx-auto",
          )}
        >
          {lead}
        </p>
      ) : null}
    </Reveal>
  );
}

export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-foreground/10 bg-card px-3 py-1 font-mono text-[0.68rem] font-medium uppercase tracking-[0.06em] text-foreground/80",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Hand-drawn flourish used beside headings. */
export function Squiggle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 12" fill="none" aria-hidden="true" className={cn("h-3 w-24", className)}>
      <path
        d="M2 8c8-7 14 3 22-2s14 5 22 0 14 5 22 0 14 5 22-1 12 3 8 5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Full-bleed infinite ticker, built from the site's own content. */
export function Ticker({ items, className }: { items: string[]; className?: string }) {
  const clean = items.filter(Boolean);
  if (clean.length === 0) return null;

  const group = (duplicate: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={duplicate ? true : undefined}>
      {clean.map((item, position) => (
        <span
          key={`${item}-${position}`}
          className="flex items-center gap-6 px-6 py-4 sm:gap-8 sm:px-8 sm:py-5"
        >
          <span className="whitespace-nowrap font-display text-2xl italic leading-none tracking-tight sm:text-3xl">
            {item}
          </span>
          <Asterisk className="size-5 shrink-0 text-coral sm:size-6" strokeWidth={2} />
        </span>
      ))}
    </div>
  );

  return (
    <div
      className={cn(
        "marquee relative overflow-hidden border-y border-white/10 bg-ink text-on-ink",
        className,
      )}
    >
      <div className="marquee-track">
        {group(false)}
        {group(true)}
      </div>
    </div>
  );
}
