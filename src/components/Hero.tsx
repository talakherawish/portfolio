"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import VisitorCount from "@/components/VisitorCount";
import LocalClock from "@/components/LocalClock";

export default function Hero() {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (glowRef.current) {
        glowRef.current.style.left = `${e.clientX}px`;
        glowRef.current.style.top = `${e.clientY}px`;
      }
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center justify-center overflow-hidden"
    >
      {/* Cursor glow */}
      <div
        ref={glowRef}
        className="pointer-events-none fixed z-10 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          width: 400,
          height: 400,
          background:
            "radial-gradient(circle, rgba(186,210,255,0.15) 0%, transparent 70%)",
        }}
      />

      {/* Tala’s live local time, top centre */}
      <motion.div
        className="absolute top-6 left-1/2 z-20 -translate-x-1/2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.6 }}
      >
        <LocalClock />
      </motion.div>

      <div className="relative z-20 flex flex-col items-center px-6 text-center">
        <motion.h1
          className="text-5xl uppercase text-slate-800 sm:text-7xl"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          Tala Kherawish
        </motion.h1>

        <VisitorCount>
          {(count) => (
            <motion.div
              className="mt-8 max-w-5xl text-[22px] leading-snug tracking-[-0.03em] text-slate-700 sm:text-[28px]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
            >
              <p className="text-[28px] sm:text-[34px]">
                Hello, stranger
                {count !== null && count > 0 && (
                  <> no. {count.toLocaleString()}</>
                )}
                .
              </p>
              {/* Three lines on wider screens; wraps naturally on phones */}
              <p>
                <span className="sm:block">
                  It’s a shame we couldn’t meet in person.
                </span>{" "}
                <span className="sm:block">
                  But you’re looking at my sky right now, and reading this in
                  my own handwriting,
                </span>{" "}
                <span className="sm:block">
                  so maybe we’re closer than you think.
                </span>
              </p>
            </motion.div>
          )}
        </VisitorCount>

        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
        >
        </motion.div>
      </div>
    </section>
  );
}
