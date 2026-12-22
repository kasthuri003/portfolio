import { Award, ExternalLink, GraduationCap } from "lucide-react";

import { useContent } from "./content-context";
import { Reveal, Section, SectionHeading } from "./ui";

export function Education() {
  const { education } = useContent();
  return (
    <Section id="education">
      <SectionHeading
        id="education"
        index="07"
        eyebrow="Education"
        title="Academic"
        accent="background"
      />
      <ol className="relative space-y-6 before:absolute before:inset-y-6 before:left-[1.1rem] before:border-l before:border-dashed before:border-foreground/20 md:before:left-[1.35rem]">
        {education.map((entry, index) => (
          <li key={`${entry.qualification}-${index}`} className="group relative pl-12 md:pl-16">
            <span className="absolute left-0 top-7 flex size-9 items-center justify-center rounded-xl border border-foreground/10 bg-brand-soft text-brand shadow-soft transition-transform duration-500 ease-lux group-hover:-rotate-6 group-hover:scale-105 md:size-11">
              <GraduationCap className="size-4" aria-hidden="true" />
            </span>
            <Reveal delay={index * 90}>
              <article className="group relative overflow-hidden rounded-[1.75rem] border border-foreground/10 border-l-4 border-l-brand bg-card p-7 shadow-soft transition-[transform,box-shadow] duration-500 ease-lux hover:-translate-y-1 hover:shadow-lift sm:p-9">
                <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                  <h3 className="max-w-2xl font-display text-2xl font-medium leading-snug tracking-tight sm:text-[1.7rem]">
                    {entry.qualification}
                  </h3>
                  {entry.period ? (
                    <p className="rounded-full bg-ink px-3.5 py-1.5 font-mono text-[0.62rem] font-medium uppercase tracking-[0.14em] text-on-ink">
                      {entry.period}
                    </p>
                  ) : null}
                </div>
                {entry.institution ? (
                  <p className="mt-2 font-mono text-[0.68rem] font-medium uppercase tracking-[0.18em] text-brand">
                    {entry.institution}
                  </p>
                ) : null}
                {entry.notes ? (
                  <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    {entry.notes}
                  </p>
                ) : null}
                {entry.result ? (
                  <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-surface px-3.5 py-1.5 text-sm">
                    <span className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                      Result
                    </span>
                    <span className="font-semibold">{entry.result}</span>
                  </p>
                ) : null}
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/** Shown only once there is at least one certificate. */
export function Certifications() {
  const { certifications } = useContent();
  if (certifications.length === 0) return null;
  return (
    <Section id="certifications" tone="surface">
      <SectionHeading
        id="certifications"
        index="08"
        eyebrow="Certifications & Achievements"
        title="Learning that"
        accent="keeps going"
      />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {certifications.map((cert, index) => (
          <li key={`${cert.title}-${cert.issuer}-${index}`}>
            <Reveal delay={index * 80} className="h-full">
              <article className="group flex h-full flex-col rounded-[1.75rem] border border-foreground/10 bg-card p-7 shadow-soft transition duration-500 hover:-translate-y-1 hover:shadow-lift">
                <div className="mb-6 flex items-center justify-between gap-3">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand transition duration-500 group-hover:-rotate-6 group-hover:bg-ink group-hover:text-on-ink">
                    <Award className="size-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full border border-foreground/10 px-3 py-1 font-mono text-[0.6rem] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                    {cert.type}
                  </span>
                </div>
                <h3 className="font-display text-xl font-medium leading-snug tracking-tight">
                  {cert.title}
                </h3>
                <p className="mt-2 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted-foreground">
                  {[cert.issuer, cert.date].filter(Boolean).join(" · ")}
                </p>
                {cert.url ? (
                  <a
                    href={cert.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-auto inline-flex items-center gap-1.5 self-start pt-6 text-sm font-semibold text-brand"
                  >
                    <span className="link-line">View certificate</span>
                    <ExternalLink className="size-4" aria-hidden="true" />
                  </a>
                ) : null}
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
