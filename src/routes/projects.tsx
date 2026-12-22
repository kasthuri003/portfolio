import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";

import { ContentProvider } from "@/components/site/content-context";
import { Footer } from "@/components/site/Footer";
import { Navbar } from "@/components/site/Navbar";
import { ProjectsPage } from "@/components/site/ProjectsPage";
import { personal } from "@/data/portfolio";
import { siteContentQuery } from "@/lib/content-query";

const description =
  "Project tracks by Kasthuri Pirabakaran — graphic design, video editing, social media campaigns and product promotional videos, with the skills, tools and services behind each one.";

export const Route = createFileRoute("/projects")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteContentQuery),
  head: ({ loaderData }) => {
    const name = loaderData?.personal.name || personal.name;
    const title = `Projects — ${name}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProjectsRoute,
  errorComponent: ({ error }: ErrorComponentProps) => {
    throw error; // handled by the site-wide error screen
  },
  notFoundComponent: () => null,
});

function ProjectsRoute() {
  const { data: content } = useSuspenseQuery(siteContentQuery);
  return (
    <ContentProvider value={content}>
      <a
        href="#projects-hero"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <Navbar />
      <main className="page-enter">
        <ProjectsPage />
      </main>
      <Footer />
    </ContentProvider>
  );
}
