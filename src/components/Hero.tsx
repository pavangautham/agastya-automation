"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { imageSource } from "@/lib/image";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useSiteContent } from "./SiteContentProvider";
import Emphasis from "./Emphasis";
import { EASE, gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Demo "scene" presets. Each one re-grades the hero photograph to hint at
 * what intelligent lighting control feels like. Purely illustrative.
 */
const SCENES = [
  { id: "evening", label: "Evening", lights: 70, shades: "Open", veil: 0.42, warmth: 0.18, bright: 1 },
  { id: "entertain", label: "Entertain", lights: 100, shades: "Open", veil: 0.28, warmth: 0.3, bright: 1.12 },
  { id: "cinema", label: "Cinema", lights: 10, shades: "Closed", veil: 0.72, warmth: 0.05, bright: 0.72 },
  { id: "night", label: "Night", lights: 25, shades: "Closed", veil: 0.6, warmth: 0.12, bright: 0.82 },
] as const;

export default function Hero() {
  const { hero } = useSiteContent();
  const root = useRef<HTMLElement>(null);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);
  const reduce = useReducedMotion();
  const scene = SCENES[sceneIndex];
  const showVideo = !!hero.videoUrl && !videoFailed && !reduce;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const split = SplitText.create("[data-hero-title] .hero-line", {
          type: "words",
          mask: "words",
        });

        const tl = gsap.timeline({ defaults: { ease: EASE.cine } });
        tl.set("[data-hero-reveal]", { visibility: "visible" })
          .fromTo("[data-hero-media]", { scale: 1.22 }, { scale: 1.06, duration: 3.4, ease: "power2.out" }, 0)
          .fromTo("[data-hero-veil]", { opacity: 1 }, { opacity: 0, duration: 2.2, ease: "power2.inOut" }, 0)
          .from("[data-hero-eyebrow]", { y: 20, autoAlpha: 0, duration: 1.2 }, 0.7)
          .from("[data-hero-rule]", { scaleX: 0, transformOrigin: "left", duration: 1.6 }, 0.7)
          .from(split.words, { yPercent: 110, duration: 1.6, stagger: 0.07 }, 0.85)
          .from("[data-hero-body]", { y: 24, autoAlpha: 0, duration: 1.4 }, 1.5)
          .from("[data-hero-cta] > *", { y: 20, autoAlpha: 0, duration: 1.2, stagger: 0.1 }, 1.65)
          .from("[data-hero-aside] > *", { y: 16, autoAlpha: 0, duration: 1.2, stagger: 0.08 }, 1.9)
          .from("[data-hero-cue]", { autoAlpha: 0, duration: 1.2 }, 2.2);

        // Scroll: the photograph drifts slower than the page; content lifts away.
        gsap.to("[data-hero-parallax]", {
          yPercent: 14,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to("[data-hero-content]", {
          y: -80,
          opacity: 0,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "35% top", end: "bottom top", scrub: true },
        });

        return () => split.revert();
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-hero-reveal]", { visibility: "visible" });
        gsap.set("[data-hero-veil]", { opacity: 0 });
        gsap.set("[data-hero-media]", { scale: 1.06 });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="home"
      aria-labelledby="hero-title"
      className="theme-dark relative isolate flex h-[100svh] min-h-[640px] flex-col overflow-hidden bg-ink"
    >
      {/* ── Media ─────────────────────────────── */}
      <div data-hero-parallax className="absolute inset-0 -z-10">
        <div
          data-hero-media
          className="grain absolute inset-0 transition-[filter] duration-[1600ms] ease-[var(--ease-cine)]"
          style={{ filter: `brightness(${scene.bright}) saturate(${0.9 + scene.warmth})` }}
        >
          <Image
            {...imageSource(hero.image)}
            alt={hero.image.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[50%_60%]"
          />
          {showVideo && (
            <video
              className="absolute inset-0 size-full object-cover"
              src={hero.videoUrl}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden
              onError={() => setVideoFailed(true)}
            />
          )}
        </div>
        {/* Warm tint, scene-driven */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[#ff9a3c] mix-blend-soft-light transition-opacity duration-[1600ms]"
          style={{ opacity: scene.warmth }}
        />
        {/* Readability veils */}
        <div
          aria-hidden
          className="absolute inset-0 bg-ink transition-opacity duration-[1600ms]"
          style={{ opacity: scene.veil }}
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink/70 via-ink/10 to-transparent" />
      </div>
      <div data-hero-veil aria-hidden className="pointer-events-none absolute inset-0 z-10 bg-ink opacity-0" />

      {/* ── Content ───────────────────────────── */}
      <div data-hero-content className="shell relative flex flex-1 flex-col justify-end pb-24 pt-32 sm:pb-28 lg:pb-20">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8 xl:col-span-8">
            <div data-hero-reveal data-hero-eyebrow className="mb-8 flex items-center gap-4 sm:mb-10">
              <span data-hero-rule className="block h-px w-10 bg-bronze sm:w-14" />
              <p className="eyebrow text-bone/80">{hero.eyebrow}</p>
            </div>

            <h1
              id="hero-title"
              data-hero-reveal
              data-hero-title
              className="display text-[clamp(3rem,10.5vw,4.25rem)] leading-[0.98] sm:text-[clamp(4rem,8.4vw,9.25rem)] sm:leading-[0.94]"
            >
              <span className="hero-line block">{hero.headline[0]}</span>
              <span className="hero-line block italic text-bone/90">
                <Emphasis text={hero.headline[1]} className="text-bronze/95" />
              </span>
            </h1>
          </div>

          <div className="lg:col-span-4 lg:pb-3">
            <p
              data-hero-reveal
              data-hero-body
              className="max-w-md text-[15px] leading-[1.75] text-bone/75 sm:text-base"
            >
              {hero.body}
            </p>
            <div data-hero-reveal data-hero-cta className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:flex-col xl:flex-row">
              <a
                href={hero.primaryCta.href}
                className="group inline-flex h-14 items-center justify-between gap-6 rounded-full bg-bone pl-7 pr-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors duration-500 hover:bg-bronze"
              >
                {hero.primaryCta.label}
                <span className="grid size-10 place-items-center rounded-full bg-ink text-bone transition-transform duration-500 group-hover:rotate-[-45deg]">
                  <ArrowRight size={16} strokeWidth={1.5} />
                </span>
              </a>
              <a
                href={hero.secondaryCta.href}
                className="inline-flex h-14 items-center justify-center rounded-full border border-bone/30 px-7 text-[12px] font-semibold uppercase tracking-[0.18em] text-bone backdrop-blur-sm transition-colors duration-500 hover:border-bone hover:bg-bone/5"
              >
                {hero.secondaryCta.label}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ── Footer rail: scroll cue + scene control ── */}
      <div className="shell absolute inset-x-0 bottom-0 z-20">
        <div className="flex items-center justify-between gap-3 border-t border-white/10 py-5 sm:gap-6">
          <a
            href="#about"
            data-hero-reveal
            data-hero-cue
            className="group flex items-center gap-4 text-[11px] uppercase tracking-[0.3em] text-bone/60 transition-colors hover:text-bone"
          >
            <span className="relative block h-8 w-px overflow-hidden bg-white/15">
              <span className="animate-cue absolute inset-0 bg-bone" />
            </span>
            <span className="hidden whitespace-nowrap lg:inline">Scroll to explore</span>
            <ArrowDown size={14} strokeWidth={1.25} className="lg:hidden" aria-label="Scroll to explore" />
          </a>

          <div data-hero-reveal data-hero-aside className="flex items-center gap-4 sm:gap-6">
            <p className="hidden whitespace-nowrap text-[10px] uppercase tracking-[0.3em] text-bone/45 lg:block" aria-live="polite">
              Lights {scene.lights}% · Shades {scene.shades}
            </p>
            <div
              role="radiogroup"
              aria-label="Preview a lighting scene"
              className="flex rounded-full border border-white/15 bg-black/30 p-1 backdrop-blur-md"
            >
              {SCENES.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={i === sceneIndex}
                  onClick={() => setSceneIndex(i)}
                  className={`h-8 rounded-full px-2 text-[9px] font-semibold uppercase tracking-[0.1em] transition-colors duration-500 min-[400px]:px-3 sm:px-4 sm:text-[10px] sm:tracking-[0.16em] ${
                    i === sceneIndex ? "bg-bone text-ink" : "text-bone/60 hover:text-bone"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
