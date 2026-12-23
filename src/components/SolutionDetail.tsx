"use client";

import { useState } from "react";
import Image from "next/image";
import { imageSource } from "@/lib/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useSiteContent } from "./SiteContentProvider";
import { useContact } from "./ContactProvider";
import Overlay, { cineEase } from "./Overlay";

export default function SolutionDetail({
  index,
  onChange,
  onClose,
}: {
  index: number | null;
  onChange: (i: number) => void;
  onClose: () => void;
}) {
  const { solutions } = useSiteContent();
  const { open: openContact } = useContact();
  // Keep the last solution rendered while the overlay animates out.
  const [shown, setShown] = useState(index);
  if (index !== null && index !== shown) setShown(index);
  const solution = shown === null ? null : solutions[shown];
  const step = (dir: -1 | 1) => {
    if (index === null) return;
    onChange((index + dir + solutions.length) % solutions.length);
  };

  return (
    <Overlay open={index !== null} onClose={onClose} label={solution?.title ?? "Solution"} onKeyNav={step}>
      {solution && (
        <div className="grid min-h-full lg:grid-cols-12">
          {/* Image */}
          <div className="relative h-[46vh] overflow-hidden lg:sticky lg:top-0 lg:col-span-7 lg:h-[100svh]">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={solution.id}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, ease: cineEase }}
              >
                <Image
                  {...imageSource(solution.image)}
                  alt={solution.image.alt}
                  fill
                  sizes="(min-width:1024px) 58vw, 100vw"
                  className="object-cover"
                />
              </motion.div>
            </AnimatePresence>
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/30 lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-ink/60" />
          </div>

          {/* Content */}
          <div className="relative flex flex-col justify-between px-[var(--gutter)] pb-10 pt-10 lg:col-span-5 lg:px-14 lg:pb-12 lg:pt-24 xl:px-20">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={solution.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.7, ease: cineEase, delay: 0.15 }}
              >
                <p className="eyebrow flex items-center gap-4">
                  <span className="font-serif text-lg normal-case italic tracking-normal text-bronze">
                    {solution.number}
                  </span>
                  Solution
                </p>
                <h2 className="display mt-6 text-[clamp(2.6rem,4.6vw,4.5rem)]">{solution.title.replace("-", "\u2011")}</h2>
                <p className="mt-6 text-lg leading-relaxed text-bone/85">{solution.summary}</p>
                <p className="mt-5 text-[15px] leading-[1.85] text-stone">{solution.detail}</p>

                <ul className="mt-10 border-t border-line">
                  {solution.capabilities.map((c, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between border-b border-line py-4 text-[14px] text-bone/85"
                    >
                      {c}
                      <span className="font-serif text-sm italic text-stone/70">0{i + 1}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    window.setTimeout(() => openContact(solution.title), 450);
                  }}
                  className="group mt-10 inline-flex h-14 items-center gap-4 rounded-full bg-bone px-7 text-[12px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors duration-500 hover:bg-bronze"
                >
                  Discuss this solution
                  <ArrowRight size={16} strokeWidth={1.5} className="transition-transform duration-500 group-hover:translate-x-1" />
                </button>
              </motion.div>
            </AnimatePresence>

            <nav aria-label="Other solutions" className="mt-14 flex items-center justify-between border-t border-line pt-6">
              <button
                type="button"
                onClick={() => step(-1)}
                className="group flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-stone transition-colors hover:text-bone"
              >
                <ArrowLeft size={16} strokeWidth={1.25} className="transition-transform group-hover:-translate-x-1" />
                Previous
              </button>
              <div className="flex gap-2" aria-hidden>
                {solutions.map((s, i) => (
                  <span
                    key={s.id}
                    className={`h-px transition-all duration-700 ${i === shown ? "w-8 bg-bronze" : "w-3 bg-white/25"}`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => step(1)}
                className="group flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-stone transition-colors hover:text-bone"
              >
                Next
                <ArrowRight size={16} strokeWidth={1.25} className="transition-transform group-hover:translate-x-1" />
              </button>
            </nav>
          </div>
        </div>
      )}
    </Overlay>
  );
}
