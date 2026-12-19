"use client";

import { useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useSiteContent } from "./SiteContentProvider";
import { navigation } from "@/data/site";
import { useActiveSection } from "@/hooks/useActiveSection";
import { useContact } from "./ContactProvider";
import MobileMenu from "./MobileMenu";
import ThemeSwitch from "./ThemeSwitch";

const SECTION_IDS = ["home", "about", "solutions", "projects", "approach", "audience", "partners", "contact"];

export default function Navbar() {
  const { brand } = useSiteContent();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const active = useActiveSection(SECTION_IDS);
  const { open: openContact } = useContact();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    // Tuck away while reading downward; return on any upward scroll.
    setHidden(y > 640 && y > prev + 4);
    if (y < prev - 4) setHidden(false);
  });

  return (
    <>
      <motion.header
        className={`fixed inset-x-0 top-0 ${menuOpen ? "z-[65]" : "z-50"} ${!scrolled && !menuOpen ? "theme-dark" : ""}`}
        animate={{ y: hidden && !menuOpen ? "-100%" : "0%" }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          className={`absolute inset-0 border-b transition-all duration-700 ${
            scrolled && !menuOpen
              ? "border-line bg-ink/80 backdrop-blur-xl"
              : "border-transparent bg-gradient-to-b from-black/40 to-transparent"
          }`}
          aria-hidden
        />
        <nav
          aria-label="Primary"
          className={`shell relative flex items-center justify-between transition-[height] duration-700 ${
            scrolled ? "h-16 lg:h-[4.5rem]" : "h-20 lg:h-24"
          }`}
        >
          <a
            href="#home"
            className="relative z-[70] font-serif text-[1.35rem] font-medium tracking-[0.42em] text-bone sm:text-[1.5rem]"
            aria-label={`${brand.name} — back to top`}
          >
            {brand.name}
          </a>

          <ul className="hidden items-center gap-10 lg:flex">
            {navigation.map((item) => {
              const isActive = active === item.href.slice(1);
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={isActive ? "location" : undefined}
                    className={`group relative py-2 text-[12px] font-medium uppercase tracking-[0.22em] transition-colors duration-500 ${
                      isActive ? "text-bone" : "text-bone/60 hover:text-bone"
                    }`}
                  >
                    {item.label}
                    <span
                      className={`absolute -bottom-0.5 left-0 h-px bg-bronze transition-all duration-700 ease-[var(--ease-cine)] ${
                        isActive ? "w-full" : "w-0 group-hover:w-full"
                      }`}
                    />
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3">
            <div className={menuOpen ? "relative z-[70]" : ""}>
              <ThemeSwitch withLabel />
            </div>
            <button
              type="button"
              onClick={() => openContact()}
              className="group relative hidden h-11 items-center overflow-hidden rounded-full border border-bronze/70 px-6 text-[12px] font-semibold uppercase tracking-[0.2em] text-bone transition-colors duration-500 hover:text-ink sm:inline-flex"
            >
              <span className="absolute inset-0 translate-y-full bg-bronze transition-transform duration-500 ease-[var(--ease-cine)] group-hover:translate-y-0" />
              <span className="relative">Let&apos;s Talk</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="relative z-[70] grid size-11 place-items-center lg:hidden"
            >
              <span className="relative block h-3 w-7">
                <span
                  className={`absolute left-0 block h-px w-full bg-bone transition-all duration-500 ${
                    menuOpen ? "top-1/2 rotate-45" : "top-0"
                  }`}
                />
                <span
                  className={`absolute left-0 block h-px bg-bone transition-all duration-500 ${
                    menuOpen ? "top-1/2 w-full -rotate-45" : "top-full w-2/3"
                  }`}
                />
              </span>
            </button>
          </div>
        </nav>
      </motion.header>

      <MobileMenu
        open={menuOpen}
        active={active}
        onClose={() => setMenuOpen(false)}
        onContact={() => {
          setMenuOpen(false);
          openContact();
        }}
      />
    </>
  );
}
