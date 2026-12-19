"use client";

import { useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { MessageCircle } from "lucide-react";
import { useSiteContent } from "./SiteContentProvider";

/** Floating WhatsApp shortcut — appears once the visitor leaves the hero. */
export default function WhatsAppButton() {
  const { whatsapp } = useSiteContent();
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setVisible(y > window.innerHeight * 0.8));

  const href = `https://wa.me/${whatsapp.number}?text=${encodeURIComponent(whatsapp.message)}`;

  return (
    <AnimatePresence>
      {visible && (
        <motion.a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Agastya on WhatsApp (opens in a new tab)"
          className="group fixed bottom-5 right-5 z-40 flex h-14 items-center gap-0 overflow-hidden rounded-full border border-line bg-ink-3/85 pl-[18px] pr-[18px] text-bone shadow-[0_10px_40px_-10px_rgba(0,0,0,0.6)] backdrop-blur-md transition-colors hover:border-bronze sm:bottom-8 sm:right-8"
          initial={{ opacity: 0, y: 24, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.9 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <MessageCircle size={20} strokeWidth={1.4} className="shrink-0 text-bronze" />
          <span className="max-w-0 overflow-hidden whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.2em] transition-all duration-700 ease-[var(--ease-cine)] group-hover:ml-3 group-hover:max-w-[120px] group-focus-visible:ml-3 group-focus-visible:max-w-[120px]">
            WhatsApp
          </span>
        </motion.a>
      )}
    </AnimatePresence>
  );
}
