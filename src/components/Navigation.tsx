"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import LocalClock from "@/components/LocalClock";

// The few destinations shown in the bar on wide screens; the menu has them all
const barLinks = ["#about", "#projects", "#experience", "#connect"];

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Work Experience", href: "#experience" },
  { label: "Trainings & Workshops", href: "#trainings" },
  { label: "Giving Back", href: "#giving-back" },
  { label: "Contact", href: "#connect" },
];

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);

  const handleClick = (href: string) => {
    setIsOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      {/* Tala’s clock and the few links float at the top of the sky the whole
          way down: no bar, no backdrop, nothing holding them. Only the words
          themselves take the pointer, so the page scrolls straight through. */}
      <header className="float-top on-sky pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className="container-page relative z-10 flex min-h-20 items-center justify-between gap-6 pr-20 sm:pr-24">
          <div className="pointer-events-auto">
            <LocalClock />
          </div>
          <nav aria-label="Sections" className="pointer-events-auto hidden items-center gap-8 lg:flex">
            {navLinks
              .filter((link) => barLinks.includes(link.href))
              .map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-[15px] text-ink-2 underline decoration-transparent underline-offset-[0.3em] transition-colors hover:text-ink hover:decoration-accent"
                >
                  {link.label}
                </a>
              ))}
          </nav>
        </div>
      </header>

      {/* Hamburger button */}
      <div
        className="fixed top-4 right-4 z-[60] cursor-pointer sm:right-6"
        onMouseEnter={() => setIsOpen(true)}
      >
        <button
          aria-label="Open menu"
          className="flex min-h-12 min-w-12 flex-col items-end justify-center gap-[5px] p-3"
          onClick={() => setIsOpen(!isOpen)}
        >
          <motion.span
            className="block h-[2px] w-7 rounded-full bg-ink"
            animate={isOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.3 }}
          />
          <motion.span
            className="block h-[2px] w-5 rounded-full bg-ink"
            animate={isOpen ? { opacity: 0 } : { opacity: 1 }}
            transition={{ duration: 0.2 }}
          />
          <motion.span
            className="block h-[2px] w-7 rounded-full bg-ink"
            animate={isOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.3 }}
          />
        </button>
      </div>

      {/* Sidebar overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-[55] bg-ink/25"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />
            <motion.nav
              className="fixed top-0 right-0 z-[58] h-full w-80 border-l border-rule bg-paper"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              onMouseLeave={() => setIsOpen(false)}
            >
              <div className="flex h-full flex-col justify-center px-12">
                {navLinks.map((link, i) => (
                  <motion.button
                    key={link.href}
                    onClick={() => handleClick(link.href)}
                    className="py-3 text-left font-display text-2xl font-light text-ink-2 transition-colors hover:text-ink"
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 30 }}
                    transition={{ delay: 0.05 * i, duration: 0.3 }}
                  >
                    {link.label}
                  </motion.button>
                ))}
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
