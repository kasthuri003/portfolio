import { Clapperboard, Code2, Palette } from "lucide-react";

import { cn } from "@/lib/utils";

import { useContent } from "./content-context";
import { Reveal, Section, SectionHeading, trackSpotlight } from "./ui";

const creativeIcons = [Palette, Clapperboard];

export function Skills() {
  const { creativeSkills, technicalSkills } = useContent();
  const hasTechnical = Boolean(technicalSkills.name) || technicalSkills.items.length > 0;

  return (
    <Section id="skills">
      <SectionHeading
        id="skills"
        index="02"
        eyebrow="Skills & Tools"
        title="Creative first,"
        accent="technically grounded"
        lead="The tools I work with and the kinds of content I produce with them."
      />
      {creativeSkills.length > 0 ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {creativeSkills.map((skill, index) => {
            const Icon = creativeIcons[index % creativeIcons.length] ?? Palette;
            const dark = index % 2 === 0;
            return (
              <Reveal key={skill.name} delay={index * 100} className="h-full">
                <article
                  onPointerMove={dark ? trackSpotlight : undefined}
                  className={cn(
                    "group relative flex h-full flex-col overflow-hidden rounded-[2rem] border p-7 shadow-soft transition-[transform,box-shadow,border-color] duration-500 ease-lux hover:-translate-y-1 hover:shadow-lift sm:p-9",
                    dark
                      ? "spotlight border-glow border-white/10 bg-ink text-on-ink"
                      : "border-foreground/10 bg-card text-foreground hover:border-brand/25",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute -right-2 -top-6 font-display text-[6.5rem] italic leading-none transition-transform duration-700 ease-lux group-hover:-translate-y-1.5 group-hover:-rotate-3",
                      dark ? "text-on-ink/10" : "text-foreground/5",
                    )}
                  >
                    0{index + 1}
                  </span>
                  <div className="relative mb-8 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-display text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
                        {skill.name}
                      </h3>
                      <p
                        className={cn(
                          "mt-2 max-w-sm text-sm leading-relaxed",
                          dark ? "text-on-ink/70" : "text-muted-foreground",
                        )}
                      >
                        {skill.summary}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "flex size-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-500 ease-lux group-hover:-rotate-6 group-hover:scale-105",
                        dark ? "bg-white/10 text-coral" : "bg-brand-soft text-brand",
                      )}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                  </div>

                  {skill.tools.length > 0 ? (
                    <>
                      <p
                        className={cn(
                          "mb-3 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.22em]",
                          dark ? "text-on-ink/55" : "text-muted-foreground",
                        )}
                      >
                        {skill.tools.length > 1 ? "Tools" : "Tool"}
                      </p>
                      <ul className="relative mb-8 flex flex-wrap gap-2">
                        {skill.tools.map((tool) => (
                          <li
                            key={tool}
                            className={cn(
                              "rounded-xl px-4 py-2 text-base font-semibold",
                              dark
                                ? "border border-white/10 bg-white/10 text-on-ink"
                                : "bg-brand-soft text-brand",
                            )}
                          >
                            {tool}
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : null}

                  {skill.areas.length > 0 ? (
                    <>
                      <p
                        className={cn(
                          "mb-3 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.22em]",
                          dark ? "text-on-ink/55" : "text-muted-foreground",
                        )}
                      >
                        Areas
                      </p>
                      <ul
                        className={cn(
                          "stagger-list grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2",
                          dark ? "text-on-ink/85" : "text-foreground/85",
                        )}
                      >
                        {skill.areas.map((area) => (
                          <li key={area} className="flex items-start gap-2.5">
                            <span
                              className="mt-1.5 size-1.5 shrink-0 rounded-full bg-coral"
                              aria-hidden="true"
                            />
                            {area}
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : null}
                </article>
              </Reveal>
            );
          })}
        </div>
      ) : null}

      {hasTechnical ? (
        <Reveal variant="scale" className="mt-5">
          <article className="relative grid gap-7 overflow-hidden rounded-[2rem] border border-foreground/10 bg-surface p-7 sm:p-9 md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] md:items-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-coral/10 blur-2xl"
            />
            <div className="relative flex items-start gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-ink text-on-ink">
                <Code2 className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="font-display text-2xl font-medium tracking-tight">
                  {technicalSkills.name}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {technicalSkills.summary}
                </p>
              </div>
            </div>
            <ul className="relative flex flex-wrap gap-2 md:justify-end">
              {technicalSkills.items.map((item) => (
                <li key={item}>
                  <span className="inline-flex items-center rounded-full border border-foreground/10 bg-card px-3.5 py-1.5 font-mono text-[0.7rem] font-medium uppercase tracking-[0.06em] text-foreground/80 transition duration-300 hover:border-brand hover:text-brand">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        </Reveal>
      ) : null}
    </Section>
  );
}
