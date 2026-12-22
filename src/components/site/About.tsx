import { GraduationCap, Lightbulb, Sparkles, Target } from "lucide-react";

import { useContent } from "./content-context";
import { Reveal, Section, SectionHeading } from "./ui";

const icons = [GraduationCap, Lightbulb, Sparkles, Target];

export function About() {
  const { about, personal } = useContent();
  const [lead, ...rest] = about.paragraphs;
  return (
    <Section id="about" tone="surface">
      <SectionHeading id="about" index="01" eyebrow="About" title="A Little" accent="About Me" />
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
        <Reveal variant="left" className="relative">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-2 -top-10 font-display text-[7rem] leading-none text-brand/15 select-none"
          >
            &ldquo;
          </span>
          <div className="relative space-y-5">
            {lead ? (
              <p className="text-pretty font-display text-2xl leading-[1.28] tracking-tight text-foreground sm:text-[1.75rem]">
                {lead}
              </p>
            ) : null}
            {rest.map((paragraph) => (
              <p key={paragraph} className="text-base leading-relaxed text-muted-foreground">
                {paragraph}
              </p>
            ))}
          </div>
          <div className="mt-9 flex items-center gap-4 border-t border-border pt-7">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-ink font-display text-xl italic text-on-ink">
              {personal.initials}
            </span>
            <div className="min-w-0">
              <p className="font-display text-lg italic leading-tight">{personal.name}</p>
              <p className="mt-0.5 truncate font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">
                {personal.location}
              </p>
            </div>
          </div>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2">
          {about.highlights.map((highlight, index) => {
            const Icon = icons[index % icons.length] ?? Sparkles;
            return (
              <Reveal
                key={highlight.label}
                delay={index * 90}
                variant={index % 2 === 0 ? "scale" : "up"}
                className="h-full"
              >
                <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-foreground/10 bg-card p-6 shadow-soft transition-[transform,box-shadow,border-color] duration-500 ease-lux hover:-translate-y-1 hover:border-brand/25 hover:shadow-lift">
                  <span
                    aria-hidden="true"
                    className="absolute right-5 top-5 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground/80"
                  >
                    0{index + 1}
                  </span>
                  <span className="mb-6 flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand transition-[transform,background-color,color] duration-500 ease-lux group-hover:-rotate-6 group-hover:bg-ink group-hover:text-on-ink">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mb-3 pr-8 text-[0.8rem] font-bold uppercase tracking-[0.14em]">
                    {highlight.label}
                  </h3>
                  <ul className="stagger-list space-y-1.5 text-sm leading-relaxed text-muted-foreground">
                    {highlight.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-[0.55rem] size-1 shrink-0 rounded-full bg-coral"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
