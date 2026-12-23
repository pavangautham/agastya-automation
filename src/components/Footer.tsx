import { navigation } from "@/data/site";
import type { SiteContent } from "@/lib/content";
import BackToTop from "./BackToTop";
import { EmailLink, PhoneLinks } from "./ContactLinks";
import Emphasis from "./Emphasis";

type Props = Pick<SiteContent, "brand" | "contact" | "social"> & {
  /** Notes that the site still shows demo projects. */
  showDemoNote: boolean;
};

export default function Footer({ brand, contact, social, showDemoNote }: Props) {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-ink pt-24 sm:pt-32">
      <div className="shell">
        <div className="grid gap-14 sm:grid-cols-3 lg:grid-cols-12">
          <div className="sm:col-span-3 lg:col-span-4">
            <p className="font-serif text-2xl font-medium tracking-[0.42em]">{brand.name}</p>
            <p className="display mt-8 max-w-sm text-[2.25rem] leading-[1.08] text-bone/90 sm:text-[2.75rem]">
              <Emphasis text={brand.tagline} />
            </p>
          </div>

          <nav aria-label="Footer" className="lg:col-span-2 lg:col-start-6">
            <p className="eyebrow !text-[10px]">Navigate</p>
            <ul className="mt-6 space-y-3">
              {navigation.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="link-line text-[15px] text-bone/80 hover:text-bone">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <p className="eyebrow !text-[10px]">Contact</p>
            <ul className="mt-6 space-y-3 text-[15px] text-bone/60">
              <li><PhoneLinks value={contact.phone} /></li>
              <li><EmailLink value={contact.email} /></li>
              <li>{contact.address}</li>
              <li className="pt-2 text-[13px] text-stone/70">{contact.hours}</li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="eyebrow !text-[10px]">Follow</p>
            <ul className="mt-6 space-y-3">
              {social.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-line text-[15px] text-bone/80 hover:text-bone"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Monumental wordmark */}
      <div aria-hidden className="mt-24 select-none overflow-hidden sm:mt-32">
        <p className="whitespace-nowrap text-center font-serif text-[19vw] font-light leading-[0.8] tracking-[0.02em] text-transparent [-webkit-text-stroke:1px_color-mix(in_srgb,var(--bronze)_45%,transparent)]">
          {brand.name}
        </p>
      </div>

      <div className="shell">
        <div className="flex flex-col-reverse items-start justify-between gap-6 border-t border-line pb-28 pt-8 text-[12px] text-stone/70 sm:flex-row sm:items-center sm:pb-8 sm:pr-24">
          <p>
            © {brand.fullName}.{showDemoNote && " Design prototype — imagery and project content are placeholders."}
          </p>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
