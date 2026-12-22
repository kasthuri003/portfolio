import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Asterisk } from "lucide-react";
import { useState } from "react";

import type { WorkItem } from "@/data/portfolio";

import { useContent } from "./content-context";
import { Chip, Reveal, Section, SectionHeading, btnPrimary, trackSpotlight } from "./ui";
import { categoryLabel, WorkLightbox, WorkMedia } from "./work";

export function Projects() {
  const { works, creativeSkills, technicalSkills, services, projectGroups } = useContent();
  const [active, setActive] = useState<WorkItem | null>(null);
  const featured = works.filter((work) => work.project);
  const hasProjects = featured.length > 0;
  const hasTechnical = Boolean(technicalSkills.name) || technicalSkills.items.length > 0;
  const skillAreas = creativeSkills.length + (hasTechnical ? 1 : 0);

  return (
    <Section id="projects">
      <SectionHeading
        id="projects"
        index="04"
        eyebrow="Projects"
        title="Selected"
        accent="projects"
        lead={
          hasProjects
            ? "A closer look at work across design, social media and video."
            : "Each project track — with the skills, tools and services behind it — has its own dedicated page."
        }
      />

      {hasProjects ? (
        <>
          <div className="grid gap-6 md:grid-cols-2">
            {featured.map((item, index) => (
              <Reveal key={item.id} delay={(index % 2) * 100} className="h-full">
                <article className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-foreground/10 bg-card shadow-soft transition duration-500 hover:-translate-y-1 hover:shadow-lift">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <WorkMedia item={item} />
                  </div>
                  <div className="flex flex-1 flex-col p-6 sm:p-8">
                    <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-brand">
                      {categoryLabel(item.category)}
                    </p>
                    <h3 className="mt-3 font-display text-2xl font-medium leading-tight tracking-tight sm:text-[1.7rem]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                    {item.tools.length > 0 ? (
                      <ul className="mt-5 flex flex-wrap gap-2" aria-label="Tools used">
                        {item.tools.map((tool) => (
                          <li key={tool}>
                            <Chip>{tool}</Chip>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setActive(item)}
                      className="mt-auto inline-flex items-center gap-2.5 self-start pt-7 text-sm font-semibold text-brand"
                    >
                      <span className="link-line">View project</span>
                      <span className="flex size-8 items-center justify-center rounded-full border border-brand/20 bg-brand-soft transition duration-300 group-hover:bg-brand group-hover:text-on-ink">
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                      </span>
                    </button>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-10 flex flex-wrap items-center justify-between gap-5 border-t border-border pt-8">
            <p className="font-mono text-[0.62rem] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              {projectGroups.length} tracks · {featured.length} featured{" "}
              {featured.length === 1 ? "work" : "works"}
            </p>
            <Link to="/projects" className={btnPrimary}>
              Explore the projects page
              <ArrowRight
                className="size-4 transition duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </Reveal>
        </>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-stretch lg:gap-10">
          <Reveal variant="left">
            <ol className="stagger-list divide-y divide-border border-y border-border">
              {projectGroups.map((group, index) => (
                <li key={group.id}>
                  <Link
                    to="/projects"
                    hash={group.id}
                    className="group -mx-2 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl px-2 py-5 transition-colors duration-300 hover:bg-accent/40 sm:gap-6 sm:py-6"
                  >
                    <span className="font-mono text-[0.68rem] font-semibold tracking-[0.18em] text-brand transition-transform duration-300 ease-lux group-hover:-translate-x-0.5">
                      0{index + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-2xl font-medium leading-tight tracking-tight transition-colors duration-300 group-hover:text-brand sm:text-[1.75rem]">
                        {group.title}
                      </span>
                      <span className="mt-1.5 block text-sm leading-relaxed text-muted-foreground">
                        {group.description}
                      </span>
                      <span className="mt-2 block font-mono text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                        {categoryLabel(group.category)}
                      </span>
                    </span>
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-foreground/10 bg-card text-foreground transition-[transform,background-color,border-color,color,box-shadow] duration-500 ease-lux group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:border-transparent group-hover:bg-brand group-hover:text-on-ink group-hover:shadow-soft sm:size-11">
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </Reveal>

          <Reveal delay={120} variant="scale" className="h-full">
            <div
              onPointerMove={trackSpotlight}
              className="group spotlight border-glow relative flex h-full flex-col justify-between overflow-hidden rounded-[2rem] border border-white/10 bg-ink p-8 text-on-ink shadow-lift sm:p-10"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-grid opacity-40 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_75%)]"
              />
              <Asterisk
                aria-hidden="true"
                className="spin-slow pointer-events-none absolute -right-6 -top-6 size-36 text-coral/20"
                strokeWidth={1.2}
              />
              <div className="relative">
                <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-coral">
                  Projects page
                </p>
                <p className="mt-5 max-w-xs text-balance font-display text-[clamp(2.1rem,3.4vw,2.9rem)] font-medium leading-[1.02] tracking-[-0.025em]">
                  The full <span className="italic text-coral">casebook</span>, track by track.
                </p>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-on-ink/70">
                  Explore every project track, the skills each one draws on, the tools behind the
                  work and the services that bring it together.
                </p>
              </div>
              <div className="relative mt-10">
                <Link
                  to="/projects"
                  className="shine shine-ink group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-background px-6 text-sm font-semibold text-foreground transition-[transform,box-shadow] duration-500 ease-lux hover:-translate-y-0.5 hover:shadow-lift active:translate-y-0 active:scale-[0.97]"
                >
                  Explore all projects
                  <ArrowRight
                    className="size-4 transition-transform duration-300 ease-lux group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
                {projectGroups.length > 0 || skillAreas > 0 || services.length > 0 ? (
                  <p className="mt-5 font-mono text-[0.6rem] font-medium uppercase tracking-[0.18em] text-on-ink/55">
                    {[
                      projectGroups.length > 0 ? `${projectGroups.length} tracks` : null,
                      skillAreas > 0 ? `${skillAreas} skill areas` : null,
                      services.length > 0 ? `${services.length} services` : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                ) : null}
              </div>
            </div>
          </Reveal>
        </div>
      )}

      <WorkLightbox item={active} onClose={() => setActive(null)} />
    </Section>
  );
}
