import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import { z } from "zod";

import { About } from "@/components/site/About";
import { Contact } from "@/components/site/Contact";
import { ContentProvider } from "@/components/site/content-context";
import { Certifications, Education } from "@/components/site/Education";
import { Experience } from "@/components/site/Experience";
import { Footer } from "@/components/site/Footer";
import { Hero } from "@/components/site/Hero";
import { Navbar } from "@/components/site/Navbar";
import { PortfolioGallery } from "@/components/site/PortfolioGallery";
import { Projects } from "@/components/site/Projects";
import { Services } from "@/components/site/Services";
import { Skills } from "@/components/site/Skills";
import { Ticker } from "@/components/site/ui";
import { personal } from "@/data/portfolio";
import { siteContentQuery } from "@/lib/content-query";

const titleFor = (name: string) =>
  `${name} — Creative Designer, Video Editor & Digital Content Creator`;
const description =
  "Portfolio of Kasthuri Pirabakaran, a creative designer, video editor and digital content creator in Jaffna, Sri Lanka, with a background in Software Engineering.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  // `work` holds the portfolio gallery filter so a filtered view can be shared.
  validateSearch: z.object({ work: z.string().optional() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(siteContentQuery),
  head: ({ loaderData }) => {
    const title = titleFor(loaderData?.personal.name || personal.name);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Index,
  errorComponent: ({ error }: ErrorComponentProps) => {
    throw error; // handled by the site-wide error screen
  },
  notFoundComponent: () => null,
});

function Index() {
  const { data: content } = useSuspenseQuery(siteContentQuery);
  const tickerItems = Array.from(
    new Set([
      ...content.personal.roles,
      ...content.services.map((service) => service.name),
      ...content.creativeSkills.flatMap((skill) => skill.tools),
    ]),
  ).filter(Boolean);
  return (
    <ContentProvider value={content}>
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <Navbar />
      <main className="page-enter">
        <Hero />
        <Ticker items={tickerItems} />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <PortfolioGallery />
        <Services />
        <Education />
        <Certifications />
        <Contact />
      </main>
      <Footer />
    </ContentProvider>
  );
}
