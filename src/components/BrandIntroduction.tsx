import Image from "next/image";
import { imageSource } from "@/lib/image";
import { ArrowRight } from "lucide-react";
import type { SiteContent } from "@/lib/content";
import RevealSection from "./RevealSection";
import SectionIndex from "./SectionIndex";
import Emphasis from "./Emphasis";

export default function BrandIntroduction({ introduction }: Pick<SiteContent, "introduction">) {
  return (
    <RevealSection id="about" aria-labelledby="about-title" className="relative overflow-hidden bg-ink py-28 sm:py-36 lg:py-48">
      <div className="shell">
        <SectionIndex index="01" label={introduction.label} />

        <div className="mt-14 grid gap-16 lg:mt-20 lg:grid-cols-12 lg:gap-8">
          {/* Imagery — staggered pair */}
          <div className="relative lg:col-span-6 lg:pr-6">
            <div
              data-reveal-image
              className="relative ml-auto aspect-[4/5] w-[88%] overflow-hidden sm:w-[78%] lg:w-[86%]"
            >
              <div data-reveal-inner className="absolute inset-0">
                <div data-parallax="10" className="absolute -inset-y-[6%] inset-x-0">
                  <Image
                    {...imageSource(introduction.primaryImage)}
                    alt={introduction.primaryImage.alt}
                    fill
                    sizes="(min-width: 1024px) 45vw, 85vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
            <div
              data-reveal-image
              className="absolute -bottom-10 left-0 aspect-[4/5] w-[44%] overflow-hidden border-[10px] border-ink sm:-bottom-16 sm:w-[38%] lg:w-[42%]"
            >
              <div data-reveal-inner className="absolute inset-0">
                <Image
                  {...imageSource(introduction.detailImage)}
                  alt={introduction.detailImage.alt}
                  fill
                  sizes="(min-width: 1024px) 20vw, 40vw"
                  className="object-cover"
                />
              </div>
            </div>
            <p
              data-reveal
              className="absolute -bottom-10 right-0 hidden whitespace-nowrap text-[10px] uppercase tracking-[0.3em] text-stone/70 sm:-bottom-16 sm:block"
            >
              {introduction.caption}
            </p>
          </div>

          {/* Narrative */}
          <div className="mt-10 flex flex-col justify-center lg:col-span-5 lg:col-start-8 lg:mt-0">
            <h2
              id="about-title"
              data-split
              className="display text-[clamp(2.75rem,6vw,5.75rem)]"
            >
              <Emphasis text={introduction.heading} />
            </h2>

            <div className="mt-10 space-y-6 text-[15px] leading-[1.85] text-stone sm:text-base lg:mt-14">
              <p data-reveal className="text-lg leading-relaxed text-bone/90 sm:text-xl">
                {introduction.paragraphs[0]}
              </p>
              {introduction.paragraphs.slice(1).map((p, i) => (
                <p key={i} data-reveal className="max-w-lg">
                  {p}
                </p>
              ))}
            </div>

            <a
              data-reveal
              href={introduction.link.href}
              className="group mt-12 inline-flex w-fit items-center gap-4 text-[12px] font-semibold uppercase tracking-[0.22em] text-bone"
            >
              <span className="link-line pb-1">{introduction.link.label}</span>
              <span className="grid size-10 place-items-center rounded-full border border-line transition-all duration-500 group-hover:border-bronze group-hover:bg-bronze group-hover:text-ink">
                <ArrowRight size={15} strokeWidth={1.5} />
              </span>
            </a>
          </div>
        </div>
      </div>
    </RevealSection>
  );
}
