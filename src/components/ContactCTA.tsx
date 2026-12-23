"use client";

import Image from "next/image";
import { imageSource } from "@/lib/image";
import { ArrowRight } from "lucide-react";
import { useSiteContent } from "./SiteContentProvider";
import RevealSection from "./RevealSection";
import { EmailLink, PhoneLinks } from "./ContactLinks";
import Emphasis from "./Emphasis";
import { useContact } from "./ContactProvider";

export default function ContactCTA() {
  const { contact, finalCta, whatsapp } = useSiteContent();
  const { open } = useContact();

  return (
    <RevealSection
      id="contact"
      aria-labelledby="contact-title"
      className="theme-dark relative isolate flex min-h-[100svh] items-center overflow-hidden bg-ink py-32"
    >
      {/* Background */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div data-parallax="16" className="grain absolute -inset-y-[10%] inset-x-0">
          <Image
            {...imageSource(finalCta.image)}
            alt={finalCta.image.alt}
            fill
            sizes="100vw"
            className="object-cover object-[50%_65%]"
          />
        </div>
        <div aria-hidden className="absolute inset-0 bg-ink/55" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-ink via-transparent to-ink" />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(11,11,10,0.7)_75%)]" />
      </div>

      <div className="shell text-center">
        <p data-reveal className="eyebrow text-bone/70">
          {finalCta.eyebrow}
        </p>
        <h2
          id="contact-title"
          data-split
          className="display mx-auto mt-8 max-w-5xl text-[clamp(3rem,8.5vw,8.5rem)] leading-[0.96]"
        >
          <Emphasis text={finalCta.heading} />
        </h2>
        <p data-reveal className="mx-auto mt-10 max-w-xl text-base leading-[1.8] text-bone/75 sm:text-lg">
          {finalCta.body}
        </p>

        <div data-reveal className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <button
            type="button"
            onClick={() => open()}
            className="group inline-flex h-16 items-center gap-6 rounded-full bg-bone pl-8 pr-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-ink transition-colors duration-500 hover:bg-bronze"
          >
            {finalCta.cta}
            <span className="grid size-12 place-items-center rounded-full bg-ink text-bone transition-transform duration-500 group-hover:rotate-[-45deg]">
              <ArrowRight size={18} strokeWidth={1.5} />
            </span>
          </button>
          <a
            href={`https://wa.me/${whatsapp.number}?text=${encodeURIComponent(whatsapp.message)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="link-line pb-1 text-[12px] font-semibold uppercase tracking-[0.2em] text-bone/80 sm:ml-6"
          >
            Or message on WhatsApp
          </a>
        </div>

        <dl data-reveal className="mx-auto mt-24 grid max-w-4xl gap-6 border-t border-white/15 pt-8 text-left sm:grid-cols-3">
          {[
            ["Call", <PhoneLinks key="call" value={contact.phone} />],
            ["Write", <EmailLink key="write" value={contact.email} />],
            ["Visit", contact.address],
          ].map(([k, v]) => (
            <div key={k as string}>
              <dt className="eyebrow !text-[10px]">{k}</dt>
              <dd className="mt-2 text-[14px] text-bone/70">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </RevealSection>
  );
}
