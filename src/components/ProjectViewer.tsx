"use client";

import { useState } from "react";
import Image from "next/image";
import { imageSource } from "@/lib/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useSiteContent } from "./SiteContentProvider";
import { useContact } from "./ContactProvider";
import Overlay, { cineEase } from "./Overlay";

const pad = (n: number) => String(n).padStart(2, "0");

export default function ProjectViewer({
  index,
  onChange,
  onClose,
}: {
  index: number | null;
  onChange: (i: number) => void;
  onClose: () => void;
}) {
  const { projects, projectsIntro } = useSiteContent();
  const { open: openContact } = useContact();
  const [shown, setShown] = useState(index);
  const [direction, setDirection] = useState<1 | -1>(1);
  if (index !== null && index !== shown) setShown(index);
  const project = shown === null ? null : projects[shown];

  const step = (dir: -1 | 1) => {
    if (index === null) return;
    setDirection(dir);
    onChange((index + dir + projects.length) % projects.length);
  };

  return (
    <Overlay open={index !== null} onClose={onClose} label="Project gallery" onKeyNav={step}>
      {project && shown !== null && (
        <div className="flex min-h-full flex-col">
          {/* Stage */}
          <div className="relative h-[58svh] overflow-hidden sm:h-[68svh]">
            <AnimatePresence initial={false} custom={direction}>
              <motion.div
                key={project.id}
                custom={direction}
                className="absolute inset-0"
                initial={{ clipPath: direction > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }}
                animate={{ clipPath: "inset(0 0% 0 0%)" }}
                exit={{ opacity: 0.4 }}
                transition={{ duration: 1.1, ease: cineEase }}
              >
                <motion.div
                  className="absolute inset-0"
                  initial={{ scale: 1.12 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.8, ease: cineEase }}
                >
                  <Image
                    {...imageSource(project.image)}
                    alt={project.image.alt}
                    fill
                    sizes="100vw"
                    className="object-cover"
                  />
                </motion.div>
              </motion.div>
            </AnimatePresence>
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/40" />

            <div className="shell absolute inset-x-0 bottom-0 flex items-end justify-between pb-6">
              <p className="font-serif text-lg italic text-bone/80" aria-live="polite">
                <span className="text-bronze">{pad(shown + 1)}</span> / {pad(projects.length)}
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous project"
                  className="grid size-12 place-items-center rounded-full border border-white/25 bg-ink/40 backdrop-blur-md transition-colors hover:border-bronze hover:text-bronze"
                >
                  <ArrowLeft size={18} strokeWidth={1.25} />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next project"
                  className="grid size-12 place-items-center rounded-full border border-white/25 bg-ink/40 backdrop-blur-md transition-colors hover:border-bronze hover:text-bronze"
                >
                  <ArrowRight size={18} strokeWidth={1.25} />
                </button>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="shell flex-1 py-10 sm:py-14">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.6, ease: cineEase }}
                className="grid gap-10 lg:grid-cols-12"
              >
                <div className="lg:col-span-7">
                  <p className="eyebrow">
                    {project.category} · {project.location}
                  </p>
                  <h2 className="display mt-5 text-[clamp(2.5rem,5vw,4.75rem)]">{project.title}</h2>
                </div>
                <div className="lg:col-span-4 lg:col-start-9">
                  {project.isDemo && (
                    <p className="mb-5 inline-flex items-center gap-2 border border-bronze/40 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-bronze">
                      Demo content · to be replaced
                    </p>
                  )}
                  <p className="text-[15px] leading-[1.85] text-stone">{project.summary}</p>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {project.scope.map((s, i) => (
                      <li key={i} className="rounded-full border border-line px-3 py-1.5 text-[12px] text-bone/80">
                        {s}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      window.setTimeout(() => openContact(), 450);
                    }}
                    className="link-line mt-8 pb-1 text-[12px] font-semibold uppercase tracking-[0.22em] text-bone"
                  >
                    {projectsIntro.viewerCta}
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Thumbnails */}
            <ul className="mt-14 grid grid-cols-3 gap-3 border-t border-line pt-6 sm:gap-5">
              {projects.map((p, i) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setDirection(i > shown ? 1 : -1);
                      onChange(i);
                    }}
                    aria-label={`Show ${p.title}`}
                    aria-current={i === shown}
                    className="group block w-full text-left"
                  >
                    <div className={`relative aspect-[16/10] overflow-hidden transition-opacity duration-500 ${i === shown ? "opacity-100" : "opacity-45 group-hover:opacity-80"}`}>
                      <Image {...imageSource(p.image)} alt="" fill sizes="30vw" className="object-cover" />
                    </div>
                    <p className={`mt-3 hidden text-[12px] sm:block ${i === shown ? "text-bone" : "text-stone"}`}>
                      {p.title}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Overlay>
  );
}
