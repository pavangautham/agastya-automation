"use client";

import { useRef } from "react";
import { EmailLink } from "./ContactLinks";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useSiteContent } from "./SiteContentProvider";
import { navigation } from "@/data/site";
import { useDialog } from "@/hooks/useDialog";
import { scrollToHash } from "@/lib/scroll";

const ease = [0.22, 1, 0.36, 1] as const;

export default function MobileMenu({
  open,
  active,
  onClose,
  onContact,
}: {
  open: boolean;
  active: string;
  onClose: () => void;
  onContact: () => void;
}) {
  const { brand, contact, social } = useSiteContent();
  const ref = useRef<HTMLDivElement>(null);
  useDialog(open, onClose, ref);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    onClose();
    // Let the overlay release the scroll lock before travelling.
    window.setTimeout(() => scrollToHash(href), 320);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          className="fixed inset-0 z-[60] flex flex-col bg-ink lg:hidden"
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.8, ease }}
        >
          <div className="shell flex flex-1 flex-col justify-between pb-10 pt-28">
            <nav aria-label="Mobile">
              <ul className="space-y-1">
                {navigation.map((item, i) => {
                  const isActive = active === item.href.slice(1);
                  return (
                    <li key={item.href} className="overflow-hidden">
                      <motion.a
                        href={item.href}
                        onClick={(e) => go(e, item.href)}
                        aria-current={isActive ? "location" : undefined}
                        className="flex items-baseline gap-5 py-2"
                        initial={{ y: "110%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "110%" }}
                        transition={{ duration: 0.9, ease, delay: 0.15 + i * 0.06 }}
                      >
                        <span className="w-6 font-sans text-[11px] tracking-[0.2em] text-stone">
                          0{i + 1}
                        </span>
                        <span
                          className={`display text-[3.25rem] leading-[1.05] sm:text-[4.5rem] ${
                            isActive ? "italic text-bronze" : "text-bone"
                          }`}
                        >
                          {item.label}
                        </span>
                      </motion.a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease, delay: 0.5 }}
              className="space-y-8"
            >
              <button
                type="button"
                onClick={onContact}
                className="flex h-14 w-full items-center justify-between rounded-full bg-bone px-7 text-[13px] font-semibold uppercase tracking-[0.2em] text-ink"
              >
                Let&apos;s Talk
                <ArrowUpRight size={18} strokeWidth={1.5} />
              </button>
              <div className="flex items-end justify-between border-t border-line pt-6 text-[12px] text-stone">
                <div className="space-y-1">
                  <p className="eyebrow !text-[10px] text-bone/70">{brand.name}</p>
                  <p><EmailLink value={contact.email} /></p>
                </div>
                <div className="flex gap-5">
                  {social.map((s) => (
                    <a key={s.label} href={s.href} className="link-line text-bone/80">
                      {s.label}
                    </a>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
