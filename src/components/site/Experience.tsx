import { ArrowUpRight, Briefcase } from "lucide-react";

import { useContent } from "./content-context";
import { Chip, Reveal, Section, SectionHeading } from "./ui";

export function Experience() {
  const { experience, works } = useContent();
  return (
    <Section id="experience" tone="surface">
      <SectionHeading
        id="experience"
        index="03"
        eyebrow="Experience"
        title="Where I've put"
        accent="creativity to work"
      />
      <ol className="relative space-y-6 before:absolute before:inset-y-6 before:left-[1.1rem] before:border-l before:border-dashed before:border-foreground/20 md:before:left-[1.35rem]">
        {experience.map((role, index) => {
          const related = works.filter((work) => role.workIds.includes(work.id));
          return (
            <li key={`${role.company}-${index}`} className="group relative pl-12 md:pl-16">
              <span className="absolute left-0 top-7 flex size-9 items-center justify-center rounded-full border border-foreground/10 bg-background text-brand shadow-soft transition-[transform,border-color,color,background-color] duration-500 ease-lux group-hover:-rotate-6 group-hover:border-brand/40 group-hover:bg-brand-soft md:size-11">
                <Briefcase className="size-4" aria-hidden="true" />
              </span>
              <Reveal delay={index * 100} variant="left">
                <article className="group relative overflow-hidden rounded-[1.75rem] border border-foreground/10 bg-card p-7 shadow-soft transition-[transform,box-shadow,border-color] duration-500 ease-lux hover:-translate-y-1 hover:border-brand/30 hover:shadow-lift sm:p-9">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-1 -top-5 font-display text-[5.5rem] italic leading-none text-foreground/5 transition-[transform,color] duration-700 ease-lux group-hover:-translate-y-1 group-hover:text-brand/10"
                  >
                    0{index + 1}
                  </span>
                  <header className="relative mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                    <div className="min-w-0">
                      <h3 className="font-display text-2xl font-medium leading-tight tracking-tight sm:text-3xl">
                        {role.company}
                      </h3>
                      <p className="mt-1.5 font-mono text-[0.68rem] font-medium uppercase tracking-[0.18em] text-brand">
                        {role.position}
                      </p>
                    </div>
                    {role.period ? (
                      <p className="rounded-full bg-ink px-3.5 py-1.5 font-mono text-[0.62rem] font-medium uppercase tracking-[0.14em] text-on-ink">
                        {role.period}
                      </p>
                    ) : null}
                  </header>
                  <ul className="relative grid gap-x-8 gap-y-2.5 text-sm text-muted-foreground sm:grid-cols-2">
                    {role.responsibilities.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <span
                          className="mt-[0.42rem] size-1.5 shrink-0 rotate-45 bg-coral"
                          aria-hidden="true"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                  {role.tools.length > 0 ? (
                    <div className="relative mt-6 flex flex-wrap items-center gap-2">
                      <span className="mr-1 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                        Tools
                      </span>
                      {role.tools.map((tool) => (
                        <Chip key={tool}>{tool}</Chip>
                      ))}
                    </div>
                  ) : null}
                  {related.length > 0 ? (
                    <div className="relative mt-6 flex flex-wrap items-center gap-2 border-t border-border pt-5">
                      <span className="mr-1 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                        Related work
                      </span>
                      {related.map((work) => (
                        <a
                          key={work.id}
                          href="#portfolio"
                          className="group/link inline-flex items-center gap-1 rounded-full border border-foreground/10 px-3 py-1 text-xs font-medium transition hover:border-brand hover:text-brand"
                        >
                          {work.title}
                          <ArrowUpRight
                            className="size-3 transition group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </a>
                      ))}
                    </div>
                  ) : null}
                </article>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
