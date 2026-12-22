import { getRouteApi } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";

import { workCategories, type WorkCategory, type WorkItem } from "@/data/portfolio";
import { cn } from "@/lib/utils";

import { useContent } from "./content-context";
import { Reveal, Section, SectionHeading } from "./ui";
import { aspectClass, categoryLabel, WorkLightbox, WorkMedia, WorkSlot } from "./work";

const routeApi = getRouteApi("/");

const filters: { id: WorkCategory | "all"; label: string }[] = [
  { id: "all", label: "All Works" },
  ...workCategories,
];

/** Empty slots shown for a category until real work is added to `works`. */
const slots: { category: WorkCategory; aspect: keyof typeof aspectClass }[] = [
  { category: "graphic-design", aspect: "portrait" },
  { category: "video-editing", aspect: "portrait" },
  { category: "promotional", aspect: "landscape" },
  { category: "social-media", aspect: "square" },
  { category: "video-editing", aspect: "landscape" },
  { category: "graphic-design", aspect: "square" },
];

export function PortfolioGallery() {
  const { works } = useContent();
  const { work } = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const [active, setActive] = useState<WorkItem | null>(null);

  const current = filters.find((filter) => filter.id === work)?.id ?? "all";
  const visible = works.filter((item) => current === "all" || item.category === current);
  const emptySlots = slots.filter((slot) => current === "all" || slot.category === current);

  return (
    <Section id="portfolio" tone="surface">
      <SectionHeading
        id="portfolio"
        index="05"
        eyebrow="Creative Portfolio"
        title="A gallery of"
        accent="visual work"
        lead="Graphic design, video edits and content made for social media and promotions."
      />

      <div role="group" aria-label="Filter work by category" className="mb-10 flex flex-wrap gap-2">
        {filters.map((filter) => {
          const selected = filter.id === current;
          return (
            <button
              key={filter.id}
              type="button"
              aria-pressed={selected}
              onClick={() =>
                void navigate({
                  to: ".",
                  search: (prev) => ({
                    ...prev,
                    work: filter.id === "all" ? undefined : filter.id,
                  }),
                  replace: true,
                  resetScroll: false,
                })
              }
              className={cn(
                "h-10 rounded-full border px-5 text-sm font-semibold transition-[transform,background-color,border-color,color,box-shadow] duration-500 ease-lux active:scale-95",
                selected
                  ? "border-transparent bg-primary text-primary-foreground shadow-soft"
                  : "border-foreground/10 bg-card text-muted-foreground hover:-translate-y-0.5 hover:border-brand hover:text-brand hover:shadow-soft",
              )}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      <div key={current} className="columns-1 gap-5 sm:columns-2 lg:columns-3">
        {visible.length > 0
          ? visible.map((item, index) => (
              <Reveal key={item.id} delay={(index % 3) * 80} className="mb-5 break-inside-avoid">
                <button
                  type="button"
                  onClick={() => setActive(item)}
                  aria-label={`View ${item.title}`}
                  className={cn(
                    "group relative block w-full overflow-hidden rounded-[1.4rem] border border-foreground/10 bg-ink text-left shadow-soft transition-[transform,box-shadow] duration-500 ease-lux hover:-translate-y-1 hover:shadow-lift",
                    aspectClass[item.aspect ?? "landscape"],
                  )}
                >
                  <WorkMedia item={item} />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/80 via-black/15 to-transparent opacity-90 transition duration-500 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100"
                  />
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-0 items-end justify-between gap-3 p-5 opacity-100 transition duration-500 sm:translate-y-3 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-visible:translate-y-0 sm:group-focus-visible:opacity-100">
                    <span className="min-w-0">
                      <span className="block font-mono text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-on-ink/75">
                        {categoryLabel(item.category)}
                      </span>
                      <span className="mt-1 block font-display text-xl italic leading-tight text-on-ink">
                        {item.title}
                      </span>
                    </span>
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-coral text-[oklch(0.19_0.02_58)]">
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </span>
                  </span>
                </button>
              </Reveal>
            ))
          : emptySlots.map((slot, index) => (
              <Reveal
                key={`${slot.category}-${slot.aspect}`}
                delay={(index % 3) * 80}
                variant={index % 2 === 0 ? "scale" : "up"}
                className="mb-5 break-inside-avoid"
              >
                <WorkSlot category={slot.category} aspect={slot.aspect} />
              </Reveal>
            ))}
      </div>

      <WorkLightbox item={active} onClose={() => setActive(null)} />
    </Section>
  );
}
