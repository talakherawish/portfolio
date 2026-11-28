"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Trainings & Workshops", href: "#trainings" },
  { label: "Projects", href: "#projects" },
  { label: "Work Experience", href: "#experience" },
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
      {/* Hamburger button */}
      <div
        className="fixed top-6 right-6 z-[60] cursor-pointer"
        onMouseEnter={() => setIsOpen(true)}
      >
        <button
          aria-label="Open menu"
          className="flex flex-col items-end gap-[5px] p-2"
          onClick={() => setIsOpen(!isOpen)}
        >
          <motion.span
            className="block h-[2px] w-7 rounded-full bg-slate-700"
            animate={isOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.3 }}
          />
          <motion.span
            className="block h-[2px] w-5 rounded-full bg-slate-700"
            animate={isOpen ? { opacity: 0 } : { opacity: 1 }}
            transition={{ duration: 0.2 }}
          />
          <motion.span
            className="block h-[2px] w-7 rounded-full bg-slate-700"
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
              className="fixed inset-0 z-[55] bg-black/20 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />
            <motion.nav
              className="fixed top-0 right-0 z-[58] h-full w-72 bg-white/80 backdrop-blur-xl shadow-2xl"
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
                    className="py-3 text-left text-xl text-slate-700 transition-colors hover:text-slate-900"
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
