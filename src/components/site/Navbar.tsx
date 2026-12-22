import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";

import { cn } from "@/lib/utils";

import { useContent } from "./content-context";

export const navLinks = [
  { id: "home", label: "Home", anchor: "#home" },
  { id: "about", label: "About", anchor: "#about" },
  { id: "skills", label: "Skills", anchor: "#skills" },
  { id: "experience", label: "Experience", anchor: "#experience" },
  { id: "projects", label: "Projects", to: "/projects" },
  { id: "portfolio", label: "Portfolio", anchor: "#portfolio" },
  { id: "contact", label: "Contact", anchor: "#contact" },
] as const;

export type NavLink = (typeof navLinks)[number];

/** Section links stay on the home page; the Projects entry is its own page. */
export function navHref(link: NavLink, onHome: boolean) {
  return "to" in link ? link.to : onHome ? link.anchor : `/${link.anchor}`;
}

function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const isDark = localStorage.getItem("theme") === "dark";
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  const toggle = () => {
    const next = !dark;
    const apply = () => {
      flushSync(() => setDark(next));
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem("theme", next ? "dark" : "light");
    };
    const doc = document as Document & { startViewTransition?: (callback: () => void) => void };
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (doc.startViewTransition && !reduceMotion) doc.startViewTransition(apply);
    else apply();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-[transform,box-shadow,border-color,color] duration-500 ease-lux hover:-translate-y-0.5 hover:border-brand hover:text-brand hover:shadow-soft active:scale-95"
    >
      <span key={dark ? "sun" : "moon"} className="theme-icon">
        {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      </span>
    </button>
  );
}

export function Navbar() {
  const { personal } = useContent();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const onHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(onHome ? "home" : "projects");

  const homeHref = onHome ? "#home" : "/";
  const contactHref = onHome ? "#contact" : "/#contact";

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!onHome) {
      setActive("projects");
      return;
    }
    const sections = navLinks.flatMap((link) => {
      if (!("anchor" in link)) return [];
      const section = document.querySelector<HTMLElement>(link.anchor);
      return section ? [section] : [];
    });
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [onHome]);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
      <span
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[3px] origin-left rounded-r-full bg-linear-to-r from-brand via-coral to-sun shadow-[0_0_14px_oklch(0.68_0.2_38/0.55)] transition-transform duration-150 ease-out will-change-transform"
        style={{ transform: `scaleX(${progress})` }}
      />
      <div
        className={cn(
          "relative mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 rounded-full border px-2.5 pl-3 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-500 ease-lux sm:pl-4",
          scrolled || open
            ? "border-border bg-background/85 shadow-soft backdrop-blur-xl"
            : "border-transparent bg-transparent",
        )}
      >
        <a
          href={homeHref}
          onClick={() => onHome && setActive("home")}
          className="group flex min-w-0 items-center gap-3"
          aria-label={`${personal.name} — home`}
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ink font-display text-xl italic text-on-ink shadow-soft transition-[transform,box-shadow] duration-500 ease-lux group-hover:-rotate-6 group-hover:shadow-lift">
            {personal.initials}
          </span>
          <span className="hidden min-w-0 flex-col leading-tight sm:flex">
            <span className="truncate text-sm font-bold tracking-tight">{personal.name}</span>
            {personal.roles[0] ? (
              <span className="truncate font-mono text-[0.6rem] uppercase tracking-[0.18em] text-muted-foreground">
                {personal.roles[0]}
              </span>
            ) : null}
          </span>
        </a>

        <nav
          aria-label="Main"
          className="hidden items-center gap-0.5 rounded-full border border-border/70 bg-card/60 p-1 backdrop-blur lg:flex"
        >
          {navLinks.map((link) => {
            const isActive = active === link.id;
            const className = cn(
              "rounded-full px-3.5 py-2 text-[0.8rem] font-semibold transition-[transform,background-color,color,box-shadow] duration-500 ease-lux",
              isActive
                ? "bg-primary text-primary-foreground shadow-soft"
                : "text-muted-foreground hover:-translate-y-px hover:bg-accent hover:text-foreground",
            );
            if ("to" in link) {
              return (
                <Link
                  key={link.id}
                  to={link.to}
                  onClick={() => setActive(link.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={className}
                >
                  {link.label}
                </Link>
              );
            }
            return (
              <a
                key={link.id}
                href={navHref(link, onHome)}
                onClick={() => setActive(link.id)}
                aria-current={isActive ? "location" : undefined}
                className={className}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <a
            href={contactHref}
            className="shine group hidden h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-[0.8rem] font-semibold text-primary-foreground shadow-soft transition-[transform,box-shadow,background-color,color] duration-500 ease-lux hover:-translate-y-0.5 hover:shadow-lift active:scale-[0.97] sm:inline-flex"
          >
            Let's talk
            <ArrowUpRight
              className="size-3.5 transition-transform duration-300 ease-lux group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-card transition-[transform,border-color,color] duration-300 ease-lux hover:border-brand hover:text-brand active:scale-95 lg:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="menu-panel mx-auto mt-2 max-w-6xl rounded-[1.75rem] border border-border bg-background/95 p-3 shadow-lift backdrop-blur-xl lg:hidden"
        >
          <div className="flex flex-col gap-0.5">
            {navLinks.map((link, index) => {
              const isActive = active === link.id;
              const className = cn(
                "menu-item flex items-center justify-between rounded-2xl px-4 py-3 transition-colors duration-300",
                isActive ? "bg-accent text-foreground" : "text-foreground hover:bg-accent",
              );
              const itemStyle = { "--item-delay": `${80 + index * 45}ms` } as CSSProperties;
              const body = (
                <>
                  <span className="font-display text-2xl tracking-tight">{link.label}</span>
                  <span className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-brand">
                    0{index + 1}
                  </span>
                </>
              );
              return "to" in link ? (
                <Link
                  key={link.id}
                  to={link.to}
                  onClick={() => {
                    setActive(link.id);
                    setOpen(false);
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={className}
                  style={itemStyle}
                >
                  {body}
                </Link>
              ) : (
                <a
                  key={link.id}
                  href={navHref(link, onHome)}
                  onClick={() => {
                    setActive(link.id);
                    setOpen(false);
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={className}
                  style={itemStyle}
                >
                  {body}
                </a>
              );
            })}
            <a
              href={contactHref}
              onClick={() => {
                if (onHome) setActive("contact");
                setOpen(false);
              }}
              style={{ "--item-delay": `${80 + navLinks.length * 45}ms` } as CSSProperties}
              className="menu-item shine mt-2 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              Let's Work Together
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
