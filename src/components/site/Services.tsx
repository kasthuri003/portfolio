import { ArrowUpRight, Megaphone, PenTool, Video } from "lucide-react";

import { useContent } from "./content-context";
import { Reveal, Section, SectionHeading, trackSpotlight } from "./ui";

const icons = [PenTool, Video, Megaphone];

export function Services() {
  const { services } = useContent();
  return (
    <Section id="services">
      <SectionHeading
        id="services"
        index="06"
        eyebrow="Services"
        title="How I can"
        accent="help"
        lead="Creative support for brands, businesses and campaigns."
      />
      <div className="grid gap-5 md:grid-cols-3">
        {services.map((service, index) => {
          const Icon = icons[index % icons.length] ?? PenTool;
          return (
            <Reveal key={service.name} delay={index * 100} variant="scale" className="h-full">
              <article
                onPointerMove={trackSpotlight}
                className="group spotlight relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-foreground/10 bg-card p-7 shadow-soft transition-[transform,box-shadow,background-color,border-color,color] duration-500 ease-lux hover:-translate-y-1.5 hover:border-white/10 hover:bg-ink hover:text-on-ink hover:shadow-lift sm:p-8"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-5 top-4 font-display text-[5rem] italic leading-none text-foreground/5 transition-[transform,color] duration-700 ease-lux group-hover:-translate-y-1 group-hover:text-on-ink/10"
                >
                  0{index + 1}
                </span>
                <span className="relative mb-7 flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-brand transition-[transform,background-color,color] duration-500 ease-lux group-hover:-rotate-6 group-hover:bg-white/10 group-hover:text-coral">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="relative font-display text-2xl font-medium leading-tight tracking-tight sm:text-[1.65rem]">
                  {service.name}
                </h3>
                <p className="relative mt-2.5 text-sm leading-relaxed text-muted-foreground transition-colors duration-500 group-hover:text-on-ink/70">
                  {service.description}
                </p>
                <ul className="relative mt-6 space-y-2.5 border-t border-border pt-6 text-sm transition-colors duration-500 group-hover:border-white/10">
                  {service.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-foreground/85 transition duration-500 group-hover:text-on-ink/85"
                    >
                      <span
                        className="mt-1.5 size-1.5 shrink-0 rounded-full bg-coral"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
                <a
                  href="#contact"
                  className="relative mt-auto inline-flex items-center gap-2 self-start pt-7 text-sm font-semibold text-brand transition duration-500 group-hover:text-coral"
                >
                  <span className="link-line">Discuss a project</span>
                  <ArrowUpRight
                    className="size-4 transition-transform duration-300 ease-lux group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
