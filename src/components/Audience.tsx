"use client";

import { useState } from "react";
import Image from "next/image";
import { imageSource } from "@/lib/image";
import { ArrowUpRight } from "lucide-react";
import { useSiteContent } from "./SiteContentProvider";
import RevealSection from "./RevealSection";
import SectionIndex from "./SectionIndex";
import Emphasis from "./Emphasis";
import { useContact } from "./ContactProvider";

export default function Audience() {
  const { audience } = useSiteContent();
  const [active, setActive] = useState(0);
  const { open: openContact } = useContact();

  return (
    <RevealSection id="audience" aria-labelledby="audience-title" className="relative bg-ink py-28 sm:py-36 lg:py-44">
      <div className="shell">
        <SectionIndex index="05" label={audience.eyebrow} />

        <div className="mt-10 grid gap-16 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <h2 id="audience-title" data-split className="display text-[clamp(2.75rem,6vw,5.75rem)]">
              <Emphasis text={audience.heading} />
            </h2>

            <ul className="mt-16 border-t border-line lg:mt-24">
              {audience.groups.map((g, i) => {
                const isActive = i === active;
                return (
                  <li key={g.title} data-reveal className="border-b border-line">
                    <button
                      type="button"
                      onMouseEnter={() => setActive(i)}
                      onFocus={() => setActive(i)}
                      onClick={() => setActive(i)}
                      aria-pressed={isActive}
                      className="group grid w-full grid-cols-[auto_1fr_auto] items-start gap-5 py-8 text-left sm:gap-8 sm:py-10"
                    >
                      <span
                        className={`pt-2 font-serif text-lg italic transition-colors duration-500 ${
                          isActive ? "text-bronze" : "text-stone/50"
                        }`}
                      >
                        0{i + 1}
                      </span>
                      <span>
                        <span
                          className={`display block text-[2rem] transition-colors duration-500 sm:text-[2.75rem] ${
                            isActive ? "text-bone" : "text-bone/45 group-hover:text-bone/80"
                          }`}
                        >
                          {g.title}
                        </span>
                        <span
                          className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[var(--ease-cine)] ${
                            isActive ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                          }`}
                        >
                          <span className="overflow-hidden">
                            <span className="mt-4 block max-w-md text-[15px] leading-[1.8] text-stone">{g.body}</span>
                            {/* Mobile image */}
                            <span className="relative mt-6 block aspect-[16/10] overflow-hidden lg:hidden">
                              <Image {...imageSource(g.image)} alt={g.image.alt} fill sizes="100vw" className="object-cover" />
                            </span>
                          </span>
                        </span>
                      </span>
                      <span
                        className={`mt-2 grid size-11 place-items-center rounded-full border transition-all duration-700 ${
                          isActive ? "rotate-45 border-bronze text-bronze" : "border-line text-stone"
                        }`}
                        aria-hidden
                      >
                        <ArrowUpRight size={16} strokeWidth={1.25} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <button
              data-reveal
              type="button"
              onClick={() => openContact()}
              className="link-line mt-10 pb-1 text-[12px] font-semibold uppercase tracking-[0.22em] text-bone"
            >
              {audience.cta}
            </button>
          </div>

          {/* Desktop image frame — crossfades with the active audience */}
          <div className="hidden lg:col-span-4 lg:col-start-9 lg:block">
            <div className="sticky top-28">
              <div data-reveal-image className="relative aspect-[3/4] overflow-hidden">
                <div data-reveal-inner className="absolute inset-0">
                  {audience.groups.map((g, i) => (
                    <Image
                      key={g.title}
                      {...imageSource(g.image)}
                      alt={i === active ? g.image.alt : ""}
                      aria-hidden={i !== active}
                      fill
                      sizes="33vw"
                      className={`object-cover transition-all duration-[1400ms] ease-[var(--ease-cine)] ${
                        i === active ? "scale-100 opacity-100" : "scale-110 opacity-0"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-5 flex justify-between text-[11px] uppercase tracking-[0.24em] text-stone">
                <span>{audience.groups[active].title}</span>
                <span className="font-serif text-sm normal-case italic tracking-normal text-bronze">
                  0{active + 1} / 0{audience.groups.length}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </RevealSection>
  );
}
