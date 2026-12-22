import { createContext, useContext } from "react";

import { defaultContent } from "@/data/portfolio";
import type { SiteContent } from "@/lib/content-schema";

const ContentContext = createContext<SiteContent>(defaultContent);

/** Hands the current site content (saved in the admin panel) to every section. */
export const ContentProvider = ContentContext.Provider;

export function useContent() {
  return useContext(ContentContext);
}
