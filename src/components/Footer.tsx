"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import NoteComposer from "@/components/NoteComposer";

const socials = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/tala-kherawish",
    icon: (
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    label: "GitHub",
    href: "https://github.com/talakherawish",
    icon: (
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
      </svg>
    ),
  },
  {
    label: "Gmail",
    href: "mailto:talakherawish@gmail.com",
    icon: (
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2.5" y="4.5" width="19" height="15" rx="2" />
        <path d="M3 6l9 7 9-7" />
      </svg>
    ),
  },
];

export default function Footer() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <footer
      id="connect"
      ref={ref}
      className="on-sky pt-[var(--section-gap)] pb-8"
    >
      {/* A letter close: the invitation, the ways in, Tala’s signature */}
      <div className="container-page grid grid-cols-1 gap-x-[var(--gap-columns)] gap-y-12 lg:grid-cols-12 lg:items-end">
        <motion.div
          className="lg:col-span-7"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2 className="text-display leading-[0.95]">Let’s Connect</h2>
          <p className="hand mt-8 text-[clamp(2.5rem,4vw,3.5rem)] leading-none text-ink">
            Tala
          </p>
          <NoteComposer />
        </motion.div>

        <motion.ul
          className="border-t border-ink lg:col-span-4 lg:col-start-9"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          {socials.map((s) => (
            <li key={s.label} className="border-b border-rule">
              <a
                href={s.href}
                target={s.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="group flex min-h-14 items-center gap-4 text-lg text-ink transition-colors"
                aria-label={s.label}
              >
                <span className="text-muted transition-colors group-hover:text-accent">
                  {s.icon}
                </span>
                <span className="underline decoration-transparent decoration-1 underline-offset-[0.2em] transition-colors group-hover:decoration-accent">
                  {s.label}
                </span>
              </a>
            </li>
          ))}
        </motion.ul>
      </div>

      <div className="container-page mt-20">
        <p className="border-t border-ink/20 pt-6 text-sm text-ink-2">
          &copy; {new Date().getFullYear()} Tala Kherawish
        </p>
      </div>
    </footer>
  );
}
