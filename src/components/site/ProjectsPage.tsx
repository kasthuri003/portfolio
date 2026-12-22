import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Asterisk,
  Clapperboard,
  Code2,
  Palette,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import type { ProjectGroup, WorkItem } from "@/data/portfolio";
import { cn } from "@/lib/utils";

import { useContent } from "./content-context";
import {
  Chip,
  Reveal,
  Section,
  SectionHeading,
  Ticker,
  btnOutline,
  btnPrimary,
  trackSpotlight,
} from "./ui";
import { aspectClass, categoryLabel, WorkLightbox, WorkMedia, WorkSlot } from "./work";

const creativeIcons = [Palette, Clapperboard];
const serviceIcons = [Palette, Clapperboard, Sparkles];
const labelClass = "font-mono text-[0.6rem] font-semibold uppercase tracking-[0.2em]";

/** Matched by name against editable lists; names that no longer exist are skipped. */
function byName<T extends { name: string }>(items: T[], names: string[]) {
  return names.flatMap((name) => {
    const match = items.find((item) => item.name === name);
    return match ? [match] : [];
  });
}

function pad(count: number) {
  return String(count).padStart(2, "0");
}

/** Counts up to `value` the first time it scrolls into view. */
function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let start: number | null = null;
    const duration = 1100;
    const step = (now: number) => {
      if (start === null) start = now;
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      setDisplay(t < 1 ? Math.round(value * eased) : value);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          raf = requestAnimationFrame(step);
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return <span ref={ref}>{pad(display)}</span>;
}

const frameTone: Record<ProjectGroup["category"], string> = {
  "graphic-design": "bg-brand-soft",
  "video-editing": "bg-sun/50",
  promotional: "bg-coral/20",
  "social-media": "bg-brand-soft/80",
};

function ProjectsHero() {
  const { personal, creativeSkills, technicalSkills, services, projectGroups, works } =
    useContent();
  const hasTechnical = Boolean(technicalSkills.name) || technicalSkills.items.length > 0;
  const tools = Array.from(
    new Set([
      ...creativeSkills.flatMap((skill) => skill.tools),
      ...works.flatMap((work) => work.tools),
    ]),
  ).filter(Boolean);
  const stats = [
    projectGroups.length > 0 ? { label: "Project tracks", value: projectGroups.length } : null,
    creativeSkills.length + (hasTechnical ? 1 : 0) > 0
      ? { label: "Skill areas", value: creativeSkills.length + (hasTechnical ? 1 : 0) }
      : null,
    tools.length > 0 ? { label: "Tools in the kit", value: tools.length } : null,
    services.length > 0 ? { label: "Services", value: services.length } : null,
  ].filter((stat): stat is { label: string; value: number } => stat !== null);

  return (
    <section
      id="projects-hero"
      className="relative isolate overflow-hidden pt-32 pb-16 sm:pt-36 md:pb-20 lg:pt-44"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grid [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="drift pointer-events-none absolute -top-40 right-[-14%] -z-10 size-[38rem] rounded-full bg-sun/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="drift pointer-events-none absolute -left-40 top-28 -z-10 size-[30rem] rounded-full bg-coral/25 blur-3xl [animation-delay:-7s]"
      />

      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-10">
          <div>
            <nav aria-label="Breadcrumb" className="rise [--delay:40ms]">
              <ol className="flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground">
                <li>
                  <Link
                    to="/"
                    className="group inline-flex items-center gap-1.5 transition-colors hover:text-brand"
                  >
                    <ArrowLeft
                      className="size-3.5 transition-transform duration-300 ease-lux group-hover:-translate-x-0.5"
                      aria-hidden="true"
                    />
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-foreground">
                  Projects
                </li>
              </ol>
            </nav>

            <p className="rise mt-7 inline-flex items-center gap-2.5 rounded-full border border-foreground/10 bg-card/70 px-4 py-1.5 font-mono text-[0.68rem] font-medium uppercase tracking-[0.2em] text-muted-foreground backdrop-blur [--delay:100ms]">
              <Asterisk
                className="spin-slow size-3.5 text-coral [animation-duration:9s]"
                aria-hidden="true"
              />
              Projects
              {personal.roles[0] ? ` · ${personal.roles[0]}` : ""}
            </p>

            <h1 className="mt-6 text-balance font-display text-[clamp(2.8rem,6.4vw,5rem)] font-medium leading-[0.93] tracking-[-0.035em]">
              <span className="line-mask">
                <span className="line-mask-inner [--delay:160ms]">Work that shows</span>
              </span>
              <span className="line-mask mt-1.5">
                <span className="line-mask-inner italic text-brand [--delay:260ms]">
                  <span className="highlight highlight-sweep">the whole toolkit.</span>
                </span>
              </span>
            </h1>

            <p className="rise mt-6 max-w-xl text-base leading-relaxed text-muted-foreground [--delay:360ms] sm:text-lg">
              A dedicated view of the project tracks I take on — the skills each one draws from, the
              tools behind it, and the work as it's published.
            </p>

            <div className="rise mt-8 flex flex-wrap gap-3 [--delay:440ms]">
              <a href="/#contact" className={btnPrimary}>
                Start a project
                <ArrowRight
                  className="size-4 transition-transform duration-300 ease-lux group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>
              {projectGroups.length > 0 ? (
                <a href="#tracks" className={btnOutline}>
                  Browse the tracks
                </a>
              ) : null}
            </div>
          </div>

          {projectGroups.length > 0 ? (
            <div className="figure-enter">
              <div className="group relative mx-auto w-full max-w-md">
                <div
                  aria-hidden="true"
                  className="absolute -inset-3 rotate-2 rounded-[2.25rem] bg-brand-soft transition-transform duration-700 ease-lux group-hover:rotate-1"
                />
                <div
                  aria-hidden="true"
                  className="absolute -bottom-6 -left-5 hidden size-24 rounded-2xl bg-dots sm:block"
                />

                <div className="border-glow relative rotate-[-0.6deg] rounded-[1.9rem] border border-foreground/10 bg-card p-6 shadow-lift transition-[transform,box-shadow] duration-700 ease-lux group-hover:-translate-y-1 group-hover:rotate-0 sm:p-7">
                  <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
                    <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                      Project index
                    </p>
                    <span className="rounded-full bg-brand-soft px-2.5 py-1 font-mono text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-brand">
                      {pad(projectGroups.length)} tracks
                    </span>
                  </div>

                  <ol className="mt-2">
                    {projectGroups.map((group, index) => (
                      <li key={group.id} className="border-b border-border/70 last:border-b-0">
                        <a
                          href={`#${group.id}`}
                          className="group/row -mx-2 flex items-center justify-between gap-4 rounded-xl px-2 py-3.5 transition-colors duration-300 hover:bg-accent/60"
                        >
                          <span className="flex min-w-0 items-baseline gap-3">
                            <span className="font-mono text-[0.62rem] font-semibold tracking-[0.16em] text-brand transition-transform duration-300 ease-lux group-hover/row:-translate-x-0.5">
                              {pad(index + 1)}
                            </span>
                            <span className="truncate font-display text-lg font-medium leading-tight transition-colors duration-300 group-hover/row:text-brand">
                              {group.title}
                            </span>
                          </span>
                          <ArrowUpRight
                            className="size-4 shrink-0 text-muted-foreground transition-[transform,color] duration-300 ease-lux group-hover/row:translate-x-0.5 group-hover/row:-translate-y-0.5 group-hover/row:text-brand"
                            aria-hidden="true"
                          />
                        </a>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-4 flex items-center gap-2.5 border-t border-border pt-4 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-muted-foreground">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink font-display text-sm italic text-on-ink">
                      {personal.initials}
                    </span>
                    <span className="truncate">{personal.location || personal.name}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {stats.length > 0 ? (
          <div className="mt-14 grid grid-cols-2 gap-3 sm:grid-flow-col sm:auto-cols-fr">
            {stats.map((stat, index) => (
              <Reveal key={stat.label} delay={index * 90} variant="scale" className="group h-full">
                <div className="h-full rounded-2xl border border-foreground/10 bg-card/80 px-5 py-5 shadow-soft backdrop-blur transition-[transform,box-shadow,border-color] duration-500 ease-lux hover:-translate-y-1 hover:border-brand/30 hover:shadow-lift sm:px-6 sm:py-6">
                  <p className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-display text-4xl font-medium italic leading-none tracking-tight text-foreground transition-colors duration-500 group-hover:text-brand sm:text-[2.6rem]">
                    <span aria-hidden="true">
                      <CountUp value={stat.value} />
                    </span>
                    <span className="sr-only">{pad(stat.value)}</span>
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

function Capabilities() {
  const { creativeSkills, technicalSkills } = useContent();
  const hasTechnical = Boolean(technicalSkills.name) || technicalSkills.items.length > 0;
  const total = creativeSkills.length + (hasTechnical ? 1 : 0);
  if (total === 0) return null;

  return (
    <Section id="capabilities">
      <SectionHeading
        id="capabilities"
        index="01"
        eyebrow="Skills & tools"
        title="What the projects"
        accent="draw on"
        lead="The creative and technical foundation behind the work — the tools I use and the areas each skill covers."
      />

      <div className={cn("grid gap-5", total > 1 ? "md:grid-cols-2 xl:grid-cols-3" : "max-w-2xl")}>
        {creativeSkills.map((skill, index) => {
          const Icon = creativeIcons[index % creativeIcons.length] ?? Palette;
          const isDark = index % 2 === 0;
          return (
            <Reveal key={skill.name} delay={index * 90} className="h-full">
              <article
                onPointerMove={isDark ? trackSpotlight : undefined}
                className={cn(
                  "group relative flex h-full flex-col overflow-hidden rounded-[2rem] border p-7 shadow-soft transition-[transform,box-shadow,border-color] duration-500 ease-lux hover:-translate-y-1 hover:shadow-lift sm:p-8",
                  isDark
                    ? "spotlight border-glow border-white/10 bg-ink text-on-ink"
                    : "border-foreground/10 bg-card text-foreground hover:border-brand/25",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute -right-2 -top-5 font-display text-[5.5rem] italic leading-none",
                    isDark ? "text-on-ink/10" : "text-foreground/5",
                  )}
                >
                  {pad(index + 1)}
                </span>

                <div className="relative flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="font-display text-[1.7rem] font-medium leading-tight tracking-tight sm:text-3xl">
                      {skill.name}
                    </h3>
                    {skill.summary ? (
                      <p
                        className={cn(
                          "mt-2 text-sm leading-relaxed",
                          isDark ? "text-on-ink/70" : "text-muted-foreground",
                        )}
                      >
                        {skill.summary}
                      </p>
                    ) : null}
                  </div>
                  <span
                    className={cn(
                      "flex size-11 shrink-0 items-center justify-center rounded-2xl transition duration-500 group-hover:-rotate-6",
                      isDark ? "bg-white/10 text-coral" : "bg-brand-soft text-brand",
                    )}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                </div>

                {skill.tools.length > 0 ? (
                  <div className="relative mt-6">
                    <p
                      className={cn(
                        labelClass,
                        isDark ? "text-on-ink/55" : "text-muted-foreground",
                      )}
                    >
                      {skill.tools.length > 1 ? "Tools" : "Tool"}
                    </p>
                    <ul className="mt-2.5 flex flex-wrap gap-2">
                      {skill.tools.map((tool) => (
                        <li
                          key={tool}
                          className={cn(
                            "rounded-xl px-3 py-1.5 text-sm font-semibold",
                            isDark
                              ? "border border-white/10 bg-white/10 text-on-ink"
                              : "bg-brand-soft text-brand",
                          )}
                        >
                          {tool}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {skill.areas.length > 0 ? (
                  <div className="relative mt-6">
                    <p
                      className={cn(
                        labelClass,
                        isDark ? "text-on-ink/55" : "text-muted-foreground",
                      )}
                    >
                      Areas
                    </p>
                    <ul
                      className={cn(
                        "stagger-list mt-2.5 grid gap-2 text-sm",
                        isDark ? "text-on-ink/85" : "text-foreground/85",
                      )}
                    >
                      {skill.areas.map((area) => (
                        <li key={area} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className={cn(
                              "mt-1.5 size-1.5 shrink-0 rounded-full",
                              isDark ? "bg-coral" : "bg-brand",
                            )}
                          />
                          {area}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </article>
            </Reveal>
          );
        })}

        {hasTechnical ? (
          <Reveal delay={creativeSkills.length * 90} variant="scale" className="h-full">
            <article className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-foreground/10 bg-sun p-7 text-[oklch(0.215_0.02_58)] shadow-soft transition-[transform,box-shadow] duration-500 ease-lux hover:-translate-y-1 hover:shadow-lift sm:p-8">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-2 -top-5 font-display text-[5.5rem] italic leading-none text-[oklch(0.215_0.02_58)] opacity-10"
              >
                {pad(creativeSkills.length + 1)}
              </span>

              <div className="relative flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-display text-[1.7rem] font-medium leading-tight tracking-tight sm:text-3xl">
                    {technicalSkills.name}
                  </h3>
                  {technicalSkills.summary ? (
                    <p className="mt-2 text-sm leading-relaxed text-[oklch(0.215_0.02_58)] opacity-75">
                      {technicalSkills.summary}
                    </p>
                  ) : null}
                </div>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[oklch(0.215_0.02_58)] text-sun transition duration-500 group-hover:-rotate-6">
                  <Code2 className="size-5" aria-hidden="true" />
                </span>
              </div>

              {technicalSkills.items.length > 0 ? (
                <div className="relative mt-6">
                  <p className={cn(labelClass, "text-[oklch(0.215_0.02_58)] opacity-65")}>
                    Languages & concepts
                  </p>
                  <ul className="mt-2.5 flex flex-wrap gap-2">
                    {technicalSkills.items.map((item) => (
                      <li
                        key={item}
                        className="rounded-full border border-black/10 bg-white/45 px-3 py-1.5 font-mono text-[0.68rem] font-medium uppercase tracking-[0.05em] text-[oklch(0.215_0.02_58)]"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </article>
          </Reveal>
        ) : null}
      </div>
    </Section>
  );
}

function ProjectWorkCard({ item, onOpen }: { item: WorkItem; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`View ${item.title}`}
      className="group relative block w-full overflow-hidden rounded-[1.5rem] border border-foreground/10 bg-ink text-left shadow-soft transition-[transform,box-shadow] duration-500 ease-lux hover:-translate-y-1 hover:shadow-lift"
    >
      <span
        className={cn("relative block overflow-hidden", aspectClass[item.aspect ?? "landscape"])}
      >
        <WorkMedia item={item} />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent transition-opacity duration-500 group-hover:opacity-90"
        />
        <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-on-ink">
          <span className="min-w-0">
            <span className="block font-mono text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-on-ink/75">
              {categoryLabel(item.category)}
            </span>
            <span className="mt-1 block font-display text-xl italic leading-tight">
              {item.title}
            </span>
          </span>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-coral text-[oklch(0.19_0.02_58)] transition-transform duration-500 ease-lux group-hover:scale-110 group-hover:-rotate-6">
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </span>
        </span>
      </span>
    </button>
  );
}

function ProjectTrack({
  group,
  index,
  works,
  onOpen,
}: {
  group: ProjectGroup;
  index: number;
  works: WorkItem[];
  onOpen: (item: WorkItem) => void;
}) {
  const { creativeSkills, services } = useContent();
  const trackSkills = byName(creativeSkills, group.skills);
  const trackServices = byName(services, group.services);
  const drawOn = Array.from(
    new Set([
      ...trackSkills.map((skill) => skill.name),
      ...trackServices.map((service) => service.name),
    ]),
  );
  const tools = Array.from(
    new Set([
      ...trackSkills.flatMap((skill) => skill.tools),
      ...works.flatMap((work) => work.tools),
    ]),
  ).filter(Boolean);
  const deliverables = trackServices[0]?.items ?? [];
  const reversed = index % 2 === 1;

  return (
    <article
      id={group.id}
      className="scroll-mt-28 border-t border-border py-14 first:border-t-0 first:pt-0 md:py-20"
    >
      <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
        <Reveal
          variant={reversed ? "right" : "left"}
          className={cn("lg:col-span-7", reversed && "lg:order-2")}
        >
          {works.length > 0 ? (
            <div className={cn("grid gap-4", works.length > 1 && "sm:grid-cols-2")}>
              {works.map((item) => (
                <ProjectWorkCard key={item.id} item={item} onOpen={() => onOpen(item)} />
              ))}
            </div>
          ) : (
            <div className="group relative">
              <div
                aria-hidden="true"
                className={cn(
                  "absolute -inset-3 -rotate-2 rounded-[2rem] transition-transform duration-700 ease-lux group-hover:rotate-0",
                  frameTone[group.category],
                )}
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-6 -left-5 hidden size-24 rounded-2xl bg-dots sm:block"
              />
              <WorkSlot
                category={group.category}
                aspect="landscape"
                className="relative rotate-[0.8deg] shadow-soft transition-[transform,box-shadow] duration-700 ease-lux group-hover:-translate-y-1 group-hover:rotate-0 group-hover:shadow-lift"
              />
            </div>
          )}
        </Reveal>

        <Reveal
          delay={120}
          variant={reversed ? "left" : "right"}
          className={cn("lg:col-span-5", reversed && "lg:order-1")}
        >
          <p className="flex items-center gap-3 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
            <span className="text-brand">Track {pad(index + 1)}</span>
            <span aria-hidden="true" className="h-px w-6 bg-border" />
            {categoryLabel(group.category)}
          </p>
          <h3 className="mt-4 font-display text-[clamp(2rem,3.8vw,2.9rem)] font-medium leading-[1] tracking-[-0.025em]">
            {group.title}
          </h3>
          {group.description ? (
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              {group.description}
            </p>
          ) : null}

          {drawOn.length > 0 || tools.length > 0 || deliverables.length > 0 ? (
            <dl className="mt-7 space-y-5 border-t border-border pt-6">
              {drawOn.length > 0 ? (
                <div>
                  <dt className={cn(labelClass, "text-muted-foreground")}>Draws on</dt>
                  <dd className="mt-2 flex flex-wrap gap-2">
                    {drawOn.map((name) => (
                      <Chip key={name}>{name}</Chip>
                    ))}
                  </dd>
                </div>
              ) : null}
              {tools.length > 0 ? (
                <div>
                  <dt className={cn(labelClass, "text-muted-foreground")}>Tools</dt>
                  <dd className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-sm font-semibold text-foreground/85">
                    {tools.map((tool) => (
                      <span key={tool} className="inline-flex items-center gap-2">
                        <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
                        {tool}
                      </span>
                    ))}
                  </dd>
                </div>
              ) : null}
              {deliverables.length > 0 ? (
                <div>
                  <dt className={cn(labelClass, "text-muted-foreground")}>Typical deliverables</dt>
                  <dd className="mt-2">
                    <ul className="stagger-list grid gap-2 text-sm text-foreground/85 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                      {deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-1.5 size-1.5 shrink-0 rounded-full bg-coral"
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ) : null}
            </dl>
          ) : null}

          <a
            href="/#contact"
            className="group mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand"
          >
            <span className="link-line">Start a project like this</span>
            <ArrowUpRight
              className="size-4 transition-transform duration-300 ease-lux group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        </Reveal>
      </div>
    </article>
  );
}

function ProjectTracks({ onOpen }: { onOpen: (item: WorkItem) => void }) {
  const { works, projectGroups } = useContent();
  if (projectGroups.length === 0) return null;

  return (
    <Section id="tracks" tone="surface">
      <SectionHeading
        id="tracks"
        index="02"
        eyebrow="Project tracks"
        title="Every track,"
        accent="up close"
        lead="Each track is a way a brief can take shape. Real work is added under its track as it's published — until then, here's exactly what the track covers."
      />
      <div>
        {projectGroups.map((group, index) => (
          <ProjectTrack
            key={group.id}
            group={group}
            index={index}
            works={works.filter((work) => work.project === group.id)}
            onOpen={onOpen}
          />
        ))}
      </div>
    </Section>
  );
}

function ProjectServices() {
  const { services } = useContent();
  if (services.length === 0) return null;

  return (
    <Section id="services">
      <SectionHeading
        id="services"
        index="03"
        eyebrow="Services"
        title="Built around"
        accent="the brief"
        lead="Take a single deliverable or combine services into one campaign."
      />
      <ol className="border-t border-border">
        {services.map((service, index) => {
          const Icon = serviceIcons[index % serviceIcons.length] ?? Sparkles;
          return (
            <li key={service.name} className="border-b border-border">
              <Reveal delay={index * 80}>
                <article className="group -mx-3 grid gap-5 rounded-[1.5rem] px-3 py-7 transition-colors duration-500 ease-lux hover:bg-surface md:mx-0 md:grid-cols-[auto_minmax(0,0.9fr)_minmax(0,1.2fr)] md:items-start md:gap-8 md:px-5 md:py-8">
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-brand">
                      {pad(index + 1)}
                    </span>
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand transition-[transform,background-color,color] duration-500 ease-lux group-hover:-rotate-6 group-hover:bg-ink group-hover:text-coral">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-2xl font-medium leading-tight tracking-tight transition-colors duration-300 group-hover:text-brand sm:text-[1.9rem]">
                      {service.name}
                    </h3>
                    {service.description ? (
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {service.description}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    {service.items.length > 0 ? (
                      <ul className="stagger-list grid gap-2 text-sm text-foreground/85 sm:grid-cols-2">
                        {service.items.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-1.5 size-1.5 shrink-0 rounded-full bg-coral"
                            />
                            {item}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <a
                      href="/#contact"
                      className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand"
                    >
                      <span className="link-line">Discuss this service</span>
                      <ArrowUpRight
                        className="size-4 transition-transform duration-300 ease-lux group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </article>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

function ProjectsCta() {
  const { contact } = useContent();

  return (
    <Section id="start" tone="ink" spotlight className="overflow-hidden border-b border-white/10">
      <div
        aria-hidden="true"
        className="spin-slow pointer-events-none absolute -bottom-28 -right-10 -z-10 hidden size-80 text-coral/10 md:block"
      >
        <Asterisk className="size-full" strokeWidth={0.8} />
      </div>
      <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end">
        <Reveal variant="left">
          <p className="flex items-center gap-3 font-mono text-[0.68rem] font-medium uppercase tracking-[0.26em] text-on-ink/65">
            <span className="font-semibold text-coral">04</span>
            <span aria-hidden="true" className="line-grow h-px w-8 bg-on-ink/25" />
            Start a project
          </p>
          <h2
            id="start-title"
            className="mt-5 text-balance font-display text-[clamp(2.3rem,5.2vw,4.1rem)] font-medium leading-[0.98] tracking-[-0.025em] text-on-ink"
          >
            Have a brief that needs
            <span className="block italic text-coral">more than one skill?</span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-on-ink/70 sm:text-lg">
            From a single poster or reel to a full campaign, tell me what you're launching and we'll
            find the right track for it.
          </p>
        </Reveal>
        <Reveal
          variant="right"
          delay={140}
          className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end"
        >
          {contact.email ? (
            <a
              href={`mailto:${contact.email}`}
              className="shine group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-coral px-6 text-sm font-semibold text-[oklch(0.19_0.02_58)] transition-[transform,box-shadow] duration-500 ease-lux hover:-translate-y-0.5 hover:shadow-lift active:translate-y-0 active:scale-[0.97]"
            >
              Email me
              <ArrowUpRight
                className="size-4 transition-transform duration-300 ease-lux group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          ) : null}
          <a
            href="/#contact"
            className="group inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 text-sm font-semibold text-on-ink transition-[transform,border-color,color] duration-500 ease-lux hover:-translate-y-0.5 hover:border-coral hover:text-coral active:translate-y-0 active:scale-[0.97]"
          >
            Open the contact form
            <ArrowRight
              className="size-4 transition-transform duration-300 ease-lux group-hover:translate-x-1"
              aria-hidden="true"
            />
          </a>
        </Reveal>
      </div>
    </Section>
  );
}

export function ProjectsPage() {
  const { personal, creativeSkills, services } = useContent();
  const [active, setActive] = useState<WorkItem | null>(null);
  const tickerItems = Array.from(
    new Set([
      ...personal.roles,
      ...creativeSkills.map((skill) => skill.name),
      ...creativeSkills.flatMap((skill) => skill.tools),
      ...services.map((service) => service.name),
    ]),
  ).filter(Boolean);

  return (
    <>
      <ProjectsHero />
      <Ticker items={tickerItems} />
      <Capabilities />
      <ProjectTracks onOpen={setActive} />
      <ProjectServices />
      <ProjectsCta />
      <WorkLightbox item={active} onClose={() => setActive(null)} />
    </>
  );
}
