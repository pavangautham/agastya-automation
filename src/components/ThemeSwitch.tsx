"use client";

import { useSyncExternalStore } from "react";
import { getTheme, setTheme, subscribeTheme } from "@/lib/theme";
import { useSiteContent } from "./SiteContentProvider";

/**
 * Presentation-only toggle for comparing the Dark and Ivory themes with
 * the client. Lives in the header and the mobile menu. Hide it via
 * `themePreview.showSwitch` in src/data/site.ts once a theme is chosen.
 */
export default function ThemeSwitch({ withLabel = false }: { withLabel?: boolean }) {
  const { themePreview } = useSiteContent();
  const theme = useSyncExternalStore(subscribeTheme, getTheme, () => themePreview.defaultTheme);
  if (!themePreview.showSwitch) return null;

  const next = theme === "dark" ? "light" : "dark";
  const nextLabel = next === "light" ? "Ivory" : "Dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${nextLabel} theme`}
      title={`Preview ${nextLabel} theme`}
      className="group inline-flex h-11 items-center gap-3 rounded-full border border-bone/25 px-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-bone/80 transition-colors duration-500 hover:border-bronze hover:text-bone"
    >
      {/* Half-filled disc — reads as a light/dark switch */}
      <span
        aria-hidden
        className="relative block size-[18px] overflow-hidden rounded-full border border-current transition-transform duration-700 ease-[var(--ease-cine)] group-hover:rotate-180"
      >
        <span className="absolute inset-y-0 left-0 w-1/2 bg-current" />
      </span>
      {withLabel && <span className="hidden pr-1 sm:inline">{theme === "dark" ? "Dark" : "Ivory"}</span>}
    </button>
  );
}
