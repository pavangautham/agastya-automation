"use client";

import { useRef } from "react";
import Image from "next/image";
import { imageSource } from "@/lib/image";
import { useSiteContent } from "./SiteContentProvider";
import { applyReveals, gsap, MOTION_OK, useGSAP } from "@/lib/animations";
import SectionIndex from "./SectionIndex";
import Emphasis from "./Emphasis";

/** One row on desktop however many steps there are (the CMS allows up to six). */
const COLUMNS: Record<number, string> = { 3: "lg:grid-cols-3", 5: "lg:grid-cols-5", 6: "lg:grid-cols-6" };

export default function Approach() {
  const { approach } = useSiteContent();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        if (root.current) applyReveals(root.current);
      });

      // The progress rail draws as the visitor reads through the stages.
      // Desktop: horizontal; mobile: vertical. No pinning, simple scrub.
      mm.add(
        { isDesktop: "(min-width: 1024px)", motion: MOTION_OK },
        (ctx) => {
          const { isDesktop, motion } = ctx.conditions as { isDesktop: boolean; motion: boolean };
          const fill = "[data-rail-fill]";
          const steps = gsap.utils.toArray<HTMLElement>("[data-step]");

          const sync = (progress: number) =>
            steps.forEach((step, i) =>
              step.classList.toggle("is-active", progress >= (i / (steps.length - 1)) * 0.97),
            );

          if (!motion) {
            sync(1);
            return;
          }

          gsap.fromTo(
            fill,
            isDesktop ? { scaleX: 0, scaleY: 1 } : { scaleY: 0, scaleX: 1 },
            {
              ...(isDesktop ? { scaleX: 1 } : { scaleY: 1 }),
              ease: "none",
              scrollTrigger: {
                trigger: "[data-process]",
                start: isDesktop ? "top 75%" : "top 70%",
                end: isDesktop ? "bottom 45%" : "bottom 55%",
                scrub: 0.6,
                onUpdate: (self) => sync(self.progress),
                onRefresh: (self) => sync(self.progress),
              },
            },
          );
        },
      );
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="approach"
      aria-labelledby="approach-title"
      className="relative overflow-hidden bg-ink-2 py-28 sm:py-36 lg:py-44"
    >
      <div className="shell">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <SectionIndex index="04" label={approach.eyebrow} />
            <h2 id="approach-title" data-split className="display mt-10 text-[clamp(2.75rem,6vw,5.75rem)]">
              <Emphasis text={approach.heading} />
            </h2>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <div data-reveal-image className="theme-dark relative aspect-[16/10] overflow-hidden">
              <div data-reveal-inner className="absolute inset-0">
                <div data-parallax="12" className="absolute -inset-y-[8%] inset-x-0">
                  <Image
                    {...imageSource(approach.image)}
                    alt={approach.image.alt}
                    fill
                    sizes="(min-width:1024px) 40vw, 100vw"
                    className="object-cover"
                  />
                </div>
              </div>
              <div aria-hidden className="absolute inset-0 bg-ink/20" />
            </div>
          </div>
        </div>

        {/* Process */}
        <div data-process className="relative mt-20 lg:mt-32">
          {/* Rail — horizontal on desktop, vertical on mobile */}
          <div aria-hidden className="absolute bottom-0 left-[7px] top-0 w-px bg-line lg:inset-x-0 lg:bottom-auto lg:top-[7px] lg:h-px lg:w-auto">
            <div
              data-rail-fill
              className="absolute inset-0 origin-top bg-bronze lg:origin-left"
            />
          </div>

          <ol className={`grid gap-14 lg:gap-10 ${COLUMNS[approach.steps.length] ?? "lg:grid-cols-4"}`}>
            {approach.steps.map((step) => (
              <li
                key={step.number}
                data-step
                className="group/step relative pl-12 lg:pl-0 lg:pt-14 [&.is-active_.node]:border-bronze [&.is-active_.node]:bg-bronze [&.is-active_.num]:text-bronze [&.is-active_.title]:text-bone"
              >
                <span
                  aria-hidden
                  className="node absolute left-0 top-1 block size-[15px] rounded-full border border-stone/50 bg-ink-2 transition-all duration-700 lg:top-0"
                />
                <span className="num font-serif text-5xl italic text-stone/50 transition-colors duration-700 lg:text-6xl">
                  {step.number}
                </span>
                <h3 className="title mt-5 text-[13px] font-semibold uppercase tracking-[0.3em] text-bone/60 transition-colors duration-700">
                  {step.title}
                </h3>
                <p className="mt-4 max-w-xs text-[15px] leading-[1.8] text-stone">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
