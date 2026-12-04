"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import VisitorCount from "@/components/VisitorCount";

export default function Hero() {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (glowRef.current) {
        // move with transform, not left/top, so it never triggers layout
        glowRef.current.style.transform = `translate3d(${e.clientX - 200}px, ${e.clientY - 200}px, 0)`;
      }
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <section
      id="home"
      className="on-sky relative flex min-h-svh items-center overflow-hidden"
    >
      {/* Cursor glow */}
      <div
        ref={glowRef}
        className="pointer-events-none fixed top-0 left-0 z-10 rounded-full"
        style={{
          width: 400,
          height: 400,
          transform: "translate3d(-400px, -400px, 0)",
          background:
            "radial-gradient(circle, var(--cursor-glow) 0%, transparent 70%)",
        }}
      />

      {/* The name sits in the middle of the sky, the letter beneath it in
          Tala’s own hand, everything on one centre line */}
      <div className="container-page relative z-20 py-28 text-center">
        <motion.p
          className="text-sm text-ink-2 sm:text-base"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          Computer Science, Birzeit University
        </motion.p>

        <motion.h1
          className="mt-4 text-display leading-[0.95]"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          Tala Kherawish
        </motion.h1>

        <VisitorCount>
          {(count) => (
            <motion.div
              className="hand mx-auto mt-8 max-w-[34ch] text-hand leading-[1.3] text-ink sm:max-w-[46ch]"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <p>
                Hello, stranger
                {count !== null && count > 0 && (
                  <> no. {count.toLocaleString()}</>
                )}
                .
              </p>
              <p>
                It’s a shame we couldn’t meet in person. But you’re looking
                at my sky right now, and reading this in my own handwriting,
                so maybe we’re closer than you think.
              </p>
            </motion.div>
          )}
        </VisitorCount>

        <motion.div
          className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <a href="#projects" className="cta">
            <span className="cta-label">See my projects</span>
            <svg
              aria-hidden="true"
              className="cta-arrow"
              width="22"
              height="10"
              viewBox="0 0 22 10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M0 5h20M16 1l4 4-4 4" />
            </svg>
          </a>
          <a href="mailto:talakherawish@gmail.com" className="link">
            Email me
          </a>
        </motion.div>
      </div>
    </section>
  );
}
