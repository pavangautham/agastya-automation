"use client";

import { useState } from "react";
import Image from "next/image";
import { imageSource } from "@/lib/image";
import { ArrowUpRight } from "lucide-react";
import { useSiteContent } from "./SiteContentProvider";
import { type Project } from "@/data/projects";
import RevealSection from "./RevealSection";
import SectionIndex from "./SectionIndex";
import Emphasis from "./Emphasis";
import ProjectViewer from "./ProjectViewer";

function DemoTag() {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-bone/80 backdrop-blur-md">
      <span className="size-1.5 rounded-full bg-bronze" />
      Demo project
    </span>
  );
}

function Meta({ project }: { project: Project }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone">
      {project.category}
      <span className="mx-3 inline-block h-px w-4 translate-y-[-3px] bg-stone/50" />
      {project.location}
    </p>
  );
}

export default function FeaturedProjects() {
  const { projects, featuredCount, projectsIntro } = useSiteContent();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [lead, second, third] = projects.slice(0, Math.min(3, featuredCount));

  return (
    <RevealSection id="projects" aria-labelledby="projects-title" className="relative bg-ink py-28 sm:py-36 lg:py-44">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionIndex index="03" label={projectsIntro.eyebrow} />
            <h2 id="projects-title" data-split className="display mt-10 text-[clamp(2.75rem,6.2vw,6rem)]">
              <Emphasis text={projectsIntro.heading} />
            </h2>
          </div>
          <div className="lg:col-span-4 lg:col-start-9 lg:pb-4">
            <p data-reveal className="text-[15px] leading-[1.85] text-stone">
              {projectsIntro.body}
            </p>
            {projects.length > 0 && <button
              data-reveal
              type="button"
              onClick={() => setOpenIndex(0)}
              className="group mt-8 inline-flex items-center gap-4 text-[12px] font-semibold uppercase tracking-[0.22em] text-bone"
            >
              <span className="link-line pb-1">{projectsIntro.cta}</span>
              <span className="grid size-10 place-items-center rounded-full border border-line transition-all duration-500 group-hover:border-bronze group-hover:bg-bronze group-hover:text-ink">
                <ArrowUpRight size={15} strokeWidth={1.5} />
              </span>
            </button>}
          </div>
        </div>

        {/* Lead project — cinematic, full width */}
        {lead && (
        <article className="mt-20 lg:mt-28">
          <button
            type="button"
            onClick={() => setOpenIndex(0)}
            aria-haspopup="dialog"
            aria-label={`View ${lead.title}`}
            className="group block w-full text-left"
          >
            <div data-reveal-image className="theme-dark relative aspect-[4/5] overflow-hidden sm:aspect-[16/10] lg:aspect-[21/10]">
              <div data-reveal-inner className="absolute inset-0">
                <Image
                  {...imageSource(lead.image)}
                  alt={lead.image.alt}
                  fill
                  sizes="(min-width:1600px) 1500px, 100vw"
                  className="object-cover transition-transform duration-[2000ms] ease-[var(--ease-cine)] group-hover:scale-[1.05]"
                />
              </div>
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-transparent" />
              {lead.isDemo && (
                <div className="absolute left-6 top-6 sm:left-10 sm:top-10">
                  <DemoTag />
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-6 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-10 lg:p-14">
                <div>
                  <span className="font-serif text-xl italic text-bronze">01</span>
                  <h3 className="display mt-3 text-[clamp(2.4rem,5.5vw,5.25rem)]">{lead.title}</h3>
                  <div className="mt-4">
                    <Meta project={lead} />
                  </div>
                </div>
                <span className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-bone">
                  View project
                  <span className="grid size-14 place-items-center rounded-full border border-white/30 transition-all duration-700 group-hover:rotate-45 group-hover:border-bronze group-hover:bg-bronze group-hover:text-ink">
                    <ArrowUpRight size={18} strokeWidth={1.25} />
                  </span>
                </span>
              </div>
            </div>
          </button>
        </article>
        )}

        {/* Supporting projects — asymmetric pair with editorial captions */}
        <div className="mt-16 grid gap-16 sm:mt-24 lg:grid-cols-12 lg:gap-8">
          {[second, third].filter((p): p is Project => Boolean(p)).map((project, i) => {
            const idx = i + 1;
            const tall = i === 0;
            return (
              <article
                key={project.id}
                className={tall ? "lg:col-span-5" : "lg:col-span-6 lg:col-start-7 lg:mt-56"}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(idx)}
                  aria-haspopup="dialog"
                  aria-label={`View ${project.title}`}
                  className="group block w-full text-left"
                >
                  <div
                    data-reveal-image
                    className={`theme-dark relative overflow-hidden ${tall ? "aspect-[4/5]" : "aspect-[4/5] sm:aspect-[5/4]"}`}
                  >
                    <div data-reveal-inner className="absolute inset-0">
                      <Image
                        {...imageSource(project.image)}
                        alt={project.image.alt}
                        fill
                        sizes="(min-width:1024px) 45vw, 100vw"
                        className="object-cover transition-transform duration-[2000ms] ease-[var(--ease-cine)] group-hover:scale-[1.06]"
                      />
                    </div>
                    <div aria-hidden className="absolute inset-0 bg-ink/10 transition-colors duration-700 group-hover:bg-ink/30" />
                    {project.isDemo && (
                      <div className="absolute left-5 top-5 sm:left-7 sm:top-7">
                        <DemoTag />
                      </div>
                    )}
                    <span className="absolute bottom-6 right-6 grid size-14 translate-y-3 place-items-center rounded-full bg-bone text-ink opacity-0 transition-all duration-700 ease-[var(--ease-cine)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                      <ArrowUpRight size={18} strokeWidth={1.25} />
                    </span>
                  </div>
                  <div data-reveal className="mt-7 flex items-start justify-between gap-6 border-t border-line pt-6">
                    <div>
                      <h3 className="display text-[2rem] transition-colors duration-500 group-hover:text-bronze sm:text-[2.5rem]">
                        {project.title}
                      </h3>
                      <div className="mt-3">
                        <Meta project={project} />
                      </div>
                    </div>
                    <span className="font-serif text-xl italic text-bronze">0{idx + 1}</span>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      </div>

      <ProjectViewer index={openIndex} onChange={setOpenIndex} onClose={() => setOpenIndex(null)} />
    </RevealSection>
  );
}
