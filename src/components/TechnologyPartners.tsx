import type { SiteContent } from "@/lib/content";
import RevealSection from "./RevealSection";
import SectionIndex from "./SectionIndex";
import Emphasis from "./Emphasis";

/**
 * Partner wall. Slots still named "Partner Brand" are marked as placeholders;
 * the marking disappears once real brand names are entered in the CMS.
 */
const isPlaceholder = (name: string) => /^partner brand$/i.test(name.trim());

export default function TechnologyPartners({ partners }: Pick<SiteContent, "partners">) {
  if (partners.slots.length === 0) return null;

  return (
    <RevealSection id="partners" aria-labelledby="partners-title" className="relative bg-ink-2 py-28 sm:py-36 lg:py-44">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionIndex index="06" label={partners.eyebrow} />
            <h2 id="partners-title" data-split className="display mt-10 text-[clamp(2.75rem,6vw,5.75rem)]">
              <Emphasis text={partners.heading} />
            </h2>
          </div>
          <p data-reveal className="max-w-sm text-[15px] leading-[1.85] text-stone lg:col-span-4 lg:col-start-9 lg:pb-4">
            {partners.body}
          </p>
        </div>

        <ul className="mt-20 grid grid-cols-2 border-l border-t border-line lg:mt-28 lg:grid-cols-4">
          {partners.slots.map((slot, i) => (
            <li
              key={i}
              className="group relative flex min-h-[136px] flex-col border-b border-r border-line transition-colors duration-700 hover:bg-ink-3 sm:aspect-[16/10] sm:min-h-0"
            >
              {/* Reveal animates the content, never the bordered cell, so grid lines stay aligned. */}
              <div data-reveal className="flex flex-1 flex-col justify-between gap-5 p-4 sm:p-8">
                <span className="flex items-start justify-between gap-3 text-[9px] uppercase leading-snug tracking-[0.2em] text-stone/80 sm:text-[10px] sm:tracking-[0.24em]">
                  <span>{slot.category}</span>
                  <span className="hidden font-serif text-sm normal-case italic tracking-normal sm:inline">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </span>
                <span className="flex flex-col items-center justify-center gap-2 text-center">
                  <span className={`${isPlaceholder(slot.name) ? "whitespace-nowrap" : "text-balance [overflow-wrap:anywhere]"} font-serif text-[13px] tracking-[0.1em] min-[400px]:text-[15px] min-[400px]:tracking-[0.14em] text-bone/40 transition-colors duration-700 group-hover:text-bone/70 sm:text-2xl sm:tracking-[0.18em]`}>
                    {slot.name.toUpperCase()}
                  </span>
                  <span className="block h-px w-6 bg-bronze/40 transition-all duration-700 group-hover:w-12 group-hover:bg-bronze" />
                </span>
                <span className="hidden text-[10px] uppercase tracking-[0.2em] text-stone/40 sm:block">
                  {isPlaceholder(slot.name) && "Logo placeholder"}
                </span>
              </div>
            </li>
          ))}
        </ul>
        {partners.slots.some((s) => isPlaceholder(s.name)) && (
          <p data-reveal className="mt-6 text-[11px] uppercase tracking-[0.22em] text-stone/50">
            Partner brands shown once approved assets are available.
          </p>
        )}
      </div>
    </RevealSection>
  );
}
