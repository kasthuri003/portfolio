import { ArrowDown, ArrowRight, Asterisk, Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { useContent } from "./content-context";
import { btnOutline, btnPrimary } from "./ui";

export function Hero() {
  const { personal, creativeSkills } = useContent();
  const [photoFailed, setPhotoFailed] = useState(false);
  const photoRef = useRef<HTMLImageElement>(null);
  const showPhoto = Boolean(personal.photo) && !photoFailed;
  const badgeText = `${personal.roles.join(" • ")} • `;
  const skillCards = creativeSkills.slice(0, 2).filter((skill) => skill.tools.length > 0);

  // An image that failed before hydration finished never fires onError.
  useEffect(() => {
    const image = photoRef.current;
    if (image && image.complete && image.naturalWidth === 0) setPhotoFailed(true);
  }, []);

  return (
    <section
      id="home"
      className="relative isolate overflow-hidden pt-32 pb-16 sm:pt-36 md:pb-24 lg:pt-44"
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

      <div className="mx-auto grid w-full max-w-6xl items-center gap-16 px-5 sm:px-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-12">
        <div>
          <p className="rise inline-flex items-center gap-2.5 rounded-full border border-foreground/10 bg-card/70 px-4 py-1.5 font-mono text-[0.68rem] font-medium uppercase tracking-[0.2em] text-muted-foreground backdrop-blur [--delay:60ms]">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-coral opacity-70" />
              <span className="relative inline-flex size-2 rounded-full bg-coral" />
            </span>
            {personal.location}
          </p>

          <h1 className="mt-7 text-balance font-display text-[clamp(2.9rem,7.4vw,5.5rem)] font-medium leading-[0.92] tracking-[-0.035em]">
            <span className="line-mask">
              <span className="line-mask-inner [--delay:120ms]">{personal.headline[0]}</span>
            </span>
            <span className="line-mask mt-1.5">
              <span className="line-mask-inner italic text-brand [--delay:220ms]">
                <span className="highlight highlight-sweep">{personal.headline[1]}</span>
              </span>
            </span>
          </h1>

          <p className="rise mt-7 max-w-xl text-base leading-relaxed text-muted-foreground [--delay:320ms] sm:text-lg">
            {personal.intro}
          </p>

          {personal.roles.length > 0 ? (
            <ul
              className="rise mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[0.7rem] font-medium uppercase tracking-[0.15em] text-foreground/80 [--delay:400ms]"
              aria-label="Professional title"
            >
              {personal.roles.map((role, index) => (
                <li key={role} className="flex items-center gap-4">
                  {index > 0 ? (
                    <Asterisk className="size-3.5 text-coral" aria-hidden="true" />
                  ) : null}
                  {role}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="rise mt-9 flex flex-wrap gap-3 [--delay:480ms]">
            <a href="#portfolio" className={btnPrimary}>
              View My Work
              <ArrowRight
                className="size-4 transition duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>
            <a href="#contact" className={btnOutline}>
              Contact Me
            </a>
            {personal.cvUrl ? (
              <a
                href={personal.cvUrl}
                download
                target="_blank"
                rel="noreferrer"
                className={btnOutline}
              >
                <Download className="size-4" aria-hidden="true" />
                Download CV
              </a>
            ) : null}
          </div>
        </div>

        <div className="figure-enter relative mx-auto w-full max-w-[23rem] sm:max-w-sm lg:max-w-none">
          <div className="group relative">
            <div
              aria-hidden="true"
              className="absolute -inset-3 -rotate-3 rounded-[2.4rem] bg-brand-soft transition-transform duration-700 ease-lux sm:-inset-4 sm:group-hover:-rotate-2"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-7 -right-5 hidden size-28 rounded-2xl bg-dots sm:block"
            />

            <figure className="group border-glow relative rotate-[1.5deg] overflow-hidden rounded-[2rem] border border-foreground/10 bg-ink shadow-lift transition-[transform,box-shadow] duration-700 ease-lux hover:rotate-0 hover:shadow-lift">
              <div className="relative aspect-[4/5]">
                {showPhoto ? (
                  <img
                    ref={photoRef}
                    src={personal.photo}
                    alt={`Portrait of ${personal.name}`}
                    width={800}
                    height={1000}
                    fetchPriority="high"
                    onError={() => setPhotoFailed(true)}
                    className="absolute inset-0 size-full object-cover object-[50%_35%] transition-transform duration-[1400ms] ease-lux group-hover:scale-[1.035]"
                  />
                ) : (
                  <div
                    className="absolute inset-0 flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <div className="absolute inset-0 bg-dots opacity-40" />
                    <div className="absolute inset-5 rounded-[1.5rem] border border-on-ink/15" />
                    <span className="relative font-display text-[9rem] italic leading-none text-on-ink sm:text-[11rem]">
                      {personal.initials}
                    </span>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/35 to-transparent p-6 pt-20 text-on-ink">
                  <p className="font-display text-2xl leading-tight">{personal.name}</p>
                  {personal.roles.length > 0 ? (
                    <p className="mt-1 text-xs text-on-ink/80">{personal.roles.join(" · ")}</p>
                  ) : null}
                </div>
              </div>
            </figure>

            {personal.roles.length > 0 ? (
              <div className="absolute -right-3 -top-8 size-24 rounded-full border border-foreground/10 bg-background shadow-lift sm:-right-7 sm:size-28">
                <svg viewBox="0 0 100 100" className="spin-slow size-full" aria-hidden="true">
                  <defs>
                    <path
                      id="hero-badge-circle"
                      d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0"
                    />
                  </defs>
                  <text className="fill-foreground font-mono text-[6.6px] font-semibold uppercase tracking-[0.12em]">
                    <textPath href="#hero-badge-circle">{badgeText}</textPath>
                  </text>
                </svg>
                <span className="absolute inset-0 m-auto flex size-10 items-center justify-center rounded-full bg-coral text-[oklch(0.19_0.02_58)]">
                  <Asterisk className="size-5" aria-hidden="true" />
                </span>
              </div>
            ) : null}

            {skillCards.map((skill, index) => {
              const position =
                index === 0
                  ? "float-slow absolute -left-4 top-8 hidden sm:-left-10 sm:block"
                  : "float-slow absolute -right-3 bottom-24 hidden sm:-right-8 sm:block";
              return (
                <div
                  key={skill.name}
                  className={cn(
                    "rounded-2xl border border-foreground/10 bg-card/95 px-4 py-3 shadow-lift backdrop-blur",
                    position,
                  )}
                  style={index === 1 ? { animationDelay: "-3.5s" } : undefined}
                >
                  <p className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {skill.name}
                  </p>
                  <p className="mt-0.5 whitespace-nowrap font-display text-lg italic leading-tight">
                    {skill.tools.join(" · ")}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto mt-16 hidden w-full max-w-6xl items-center gap-3 px-5 font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground sm:px-8 md:flex">
        <span className="flex size-9 items-center justify-center rounded-full border border-border bg-card">
          <ArrowDown className="bob size-4 text-brand" aria-hidden="true" />
        </span>
        Scroll to explore
      </div>
    </section>
  );
}
