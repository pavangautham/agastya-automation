"use client";

import { useState } from "react";
import Image from "next/image";
import { imageSource } from "@/lib/image";
import { ArrowUpRight } from "lucide-react";
import { useSiteContent } from "./SiteContentProvider";
import { type Solution } from "@/data/solutions";
import RevealSection from "./RevealSection";
import SectionIndex from "./SectionIndex";
import Emphasis from "./Emphasis";
import SolutionDetail from "./SolutionDetail";

/**
 * Asymmetric composition. Each entry sets the tile's grid placement and
 * aspect ratio at large sizes so the four solutions never read as a
 * uniform card grid.
 */
const LAYOUT = [
  { tile: "lg:col-span-7", frame: "aspect-[4/5] sm:aspect-[5/4]", sizes: "(min-width:1024px) 58vw, 100vw" },
  { tile: "lg:col-span-4 lg:col-start-9 lg:mt-48", frame: "aspect-[4/5] sm:aspect-[3/4]", sizes: "(min-width:1024px) 33vw, 100vw" },
  { tile: "lg:col-span-5 lg:-mt-24", frame: "aspect-[4/5]", sizes: "(min-width:1024px) 42vw, 100vw" },
  { tile: "lg:col-span-7 lg:col-start-6 lg:mt-40", frame: "aspect-[4/5] sm:aspect-[4/3]", sizes: "(min-width:1024px) 58vw, 100vw" },
];

/** Beyond the four the design was drawn for: plain, evenly spaced pairs. */
const EXTRA_LAYOUT = { tile: "lg:col-span-6 lg:mt-24", frame: "aspect-[4/5] sm:aspect-[5/4]", sizes: "(min-width:1024px) 50vw, 100vw" };

function SolutionTile({
  solution,
  total,
  layout,
  onOpen,
}: {
  solution: Solution;
  total: number;
  layout: (typeof LAYOUT)[number];
  onOpen: () => void;
}) {
  return (
    <article data-reveal="solo" className={layout.tile}>
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        aria-label={`${solution.title} — explore solution`}
        className="group relative block w-full overflow-hidden text-left"
      >
        <div className={`theme-dark relative ${layout.frame} overflow-hidden bg-ink-3`}>
          <Image
            {...imageSource(solution.image)}
            alt={solution.image.alt}
            fill
            sizes={layout.sizes}
            className="object-cover transition-transform duration-[1800ms] ease-[var(--ease-cine)] group-hover:scale-[1.07] group-focus-visible:scale-[1.07]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-ink/10 transition-opacity duration-700 group-hover:opacity-90"
          />
          <div aria-hidden className="absolute inset-0 bg-ink/0 transition-colors duration-700 group-hover:bg-ink/20" />

          {/* Top rail */}
          <div className="absolute inset-x-0 top-0 flex items-start justify-between p-6 sm:p-8">
            <span className="font-serif text-xl italic text-bone/90">
              {solution.number}
              <span className="ml-1 font-sans text-[10px] not-italic tracking-[0.2em] text-bone/40">/ {String(total).padStart(2, "0")}</span>
            </span>
            <span className="grid size-12 place-items-center rounded-full border border-white/25 text-bone backdrop-blur-sm transition-all duration-700 ease-[var(--ease-cine)] group-hover:rotate-45 group-hover:border-bronze group-hover:bg-bronze group-hover:text-ink">
              <ArrowUpRight size={18} strokeWidth={1.25} />
            </span>
          </div>

          {/* Caption */}
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-10">
            <h3 className="display max-w-md text-[2.1rem] leading-[1.02] sm:text-[2.6rem] xl:text-[3rem]">
              {solution.title.replace("-", "\u2011")}
            </h3>
            <div className="grid transition-[grid-template-rows,opacity] duration-700 ease-[var(--ease-cine)] [@media(hover:hover)]:grid-rows-[0fr] [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:grid-rows-[1fr] [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-visible:grid-rows-[1fr] [@media(hover:hover)]:group-focus-visible:opacity-100">
              <div className="overflow-hidden">
                <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-bone/75">{solution.summary}</p>
              </div>
            </div>
            <span className="mt-6 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-bone">
              <span className="block h-px w-8 bg-bronze transition-all duration-700 ease-[var(--ease-cine)] group-hover:w-14" />
              Explore
            </span>
          </div>
        </div>
      </button>
    </article>
  );
}

export default function Solutions() {
  const { solutions, solutionsIntro } = useSiteContent();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <RevealSection id="solutions" aria-labelledby="solutions-title" className="relative bg-ink-2 py-28 sm:py-36 lg:py-44">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionIndex index="02" label={solutionsIntro.eyebrow} />
            <h2
              id="solutions-title"
              data-split
              className="display mt-10 max-w-4xl text-[clamp(2.75rem,6.2vw,6rem)]"
            >
              <Emphasis text={solutionsIntro.heading} />
            </h2>
          </div>
          <p data-reveal className="max-w-sm text-[15px] leading-[1.85] text-stone lg:col-span-4 lg:pb-4">
            {solutionsIntro.body}
          </p>
        </div>

        <div className="mt-20 grid gap-6 sm:gap-8 lg:mt-28 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-0">
          {solutions.map((s, i) => (
            <SolutionTile key={s.id} solution={s} total={solutions.length} layout={LAYOUT[i] ?? EXTRA_LAYOUT} onOpen={() => setOpenIndex(i)} />
          ))}
        </div>
      </div>

      <SolutionDetail index={openIndex} onChange={setOpenIndex} onClose={() => setOpenIndex(null)} />
    </RevealSection>
  );
}
