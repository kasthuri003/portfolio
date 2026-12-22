import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUp, ArrowUpRight, Asterisk } from "lucide-react";

import { useContent } from "./content-context";
import { navHref, navLinks } from "./Navbar";

export function Footer() {
  const { personal, contact } = useContent();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const onHome = pathname === "/";

  return (
    <footer className="relative isolate overflow-hidden bg-ink text-on-ink">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grid opacity-30 [mask-image:radial-gradient(ellipse_at_bottom,black,transparent_80%)]"
      />
      <div className="mx-auto w-full max-w-6xl px-5 pt-16 sm:px-8 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-end">
          <div className="min-w-0">
            <p className="font-mono text-[0.62rem] font-medium uppercase tracking-[0.24em] text-coral">
              Portfolio
            </p>
            <p className="mt-4 break-words font-display text-[clamp(2.1rem,8.5vw,4.75rem)] font-medium leading-[0.95] tracking-[-0.03em]">
              {personal.name}
              <Asterisk
                className="ml-2 inline size-[0.55em] align-baseline text-coral"
                strokeWidth={2}
                aria-hidden="true"
              />
            </p>
            {personal.roles.length > 0 ? (
              <p className="mt-4 font-mono text-[0.64rem] uppercase tracking-[0.2em] text-on-ink/55">
                {personal.roles.join(" · ")}
              </p>
            ) : null}
          </div>
          <div className="flex flex-col gap-6 lg:items-end">
            <nav
              aria-label="Footer"
              className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-on-ink/70 lg:justify-end"
            >
              {navLinks.map((link) =>
                "to" in link ? (
                  <Link
                    key={link.id}
                    to={link.to}
                    className="link-line transition hover:text-on-ink"
                  >
                    {link.label}
                  </Link>
                ) : (
                  <a
                    key={link.id}
                    href={navHref(link, onHome)}
                    className="link-line transition hover:text-on-ink"
                  >
                    {link.label}
                  </a>
                ),
              )}
            </nav>
            <div className="flex flex-wrap items-center gap-3">
              {contact.email ? (
                <a
                  href={`mailto:${contact.email}`}
                  className="shine group inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 text-sm font-semibold text-on-ink transition-[transform,border-color,box-shadow] duration-500 ease-lux hover:-translate-y-0.5 hover:border-coral hover:shadow-lift active:scale-[0.97]"
                >
                  Start a conversation
                  <ArrowUpRight
                    className="size-4 text-coral transition-transform duration-300 ease-lux group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              ) : null}
              <a
                href={onHome ? "#home" : "/#home"}
                aria-label="Back to top"
                className="group inline-flex size-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-on-ink transition-[transform,border-color,color] duration-500 ease-lux hover:-translate-y-0.5 hover:border-coral hover:text-coral active:scale-95"
              >
                <ArrowUp
                  className="size-4 transition-transform duration-300 ease-lux group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col-reverse items-start justify-between gap-4 border-t border-white/10 py-6 text-xs text-on-ink/55 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {personal.name}. All rights reserved.
          </p>
          <Link
            to="/admin"
            className="underline-offset-4 transition hover:text-on-ink hover:underline"
          >
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
