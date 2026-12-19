"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { SiteContent } from "@/lib/content";

const SiteContentContext = createContext<SiteContent | null>(null);

/** Makes the CMS content (loaded on the server) available to client components. */
export default function SiteContentProvider({ content, children }: { content: SiteContent; children: ReactNode }) {
  return <SiteContentContext.Provider value={content}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent(): SiteContent {
  const value = useContext(SiteContentContext);
  if (!value) throw new Error("useSiteContent must be used inside <SiteContentProvider>.");
  return value;
}
