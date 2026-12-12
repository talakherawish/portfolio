"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import type { Project } from "@/components/projects-data";

/*
 * A project, opened: its screenshots, what it does, and how it is built.
 * Projects without facts or highlights simply leave those parts out.
 */

export function Arrow() {
  return (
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
  );
}

/** A few numbers, each beside what it counts */
export function Facts({ facts }: { facts: NonNullable<Project["facts"]> }) {
  return (
    <ul className="grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-3">
      {facts.map((f) => (
        <li key={f.label} className="contents">
          <span className="font-display text-[1.75rem] leading-none font-light whitespace-nowrap text-ink">
            {f.value}
          </span>
          <span className="text-[15px] leading-snug text-ink-2">{f.label}</span>
        </li>
      ))}
    </ul>
  );
}

const roundButton =
  "flex h-11 w-11 items-center justify-center rounded-[3px] border border-ink/30 bg-card text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper";

function Shots({ project, layoutId }: { project: Project; layoutId: string }) {
  const [current, setCurrent] = useState(0);
  const { images, captions, title } = project;
  const many = images.length > 1;
  const go = (step: number) =>
    setCurrent((c) => (c + step + images.length) % images.length);

  // Left and right arrow keys turn the pictures
  useEffect(() => {
    if (!many) return;
    const onKey = (e: KeyboardEvent) => {
      const step = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
      if (step) setCurrent((c) => (c + step + images.length) % images.length);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [many, images.length]);

  return (
    <div>
      {/* The same picture that was in the card or the folder, grown */}
      <motion.div
        layoutId={layoutId}
        transition={{ type: "spring", damping: 32, stiffness: 320 }}
        className="relative aspect-[16/10] overflow-hidden"
      >
        <Image
          src={images[current]}
          alt={captions?.[current] ?? `${title} screenshot ${current + 1}`}
          fill
          quality={95}
          className="object-cover"
          sizes="(max-width: 1056px) 100vw, 1024px"
        />
      </motion.div>

      {(many || captions) && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-rule px-5 py-4 sm:px-10">
          <p className="min-w-0 flex-1 basis-60 text-sm leading-snug text-muted" aria-live="polite">
            {captions?.[current]}
          </p>
          {many && (
            <div className="flex items-center gap-2">
              {images.map((src, i) => (
                <button
                  key={src}
                  onClick={() => setCurrent(i)}
                  aria-label={`Picture ${i + 1} of ${images.length}`}
                  aria-current={i === current}
                  className={`relative hidden h-11 w-[70px] overflow-hidden rounded-[3px] transition-opacity sm:block ${
                    i === current
                      ? "ring-1 ring-ink ring-offset-2 ring-offset-card"
                      : "opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image src={src} alt="" fill sizes="70px" className="object-cover" />
                </button>
              ))}
              <button onClick={() => go(-1)} aria-label="Previous picture" className={`${roundButton} sm:ml-2`}>
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M9 1L3 7l6 6" />
                </svg>
              </button>
              <button onClick={() => go(1)} aria-label="Next picture" className={roundButton}>
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M5 1l6 6-6 6" />
                </svg>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function ProjectModal({
  project,
  onClose,
  from = "shot",
}: {
  project: Project;
  onClose: () => void;
  /** Where it was opened from: the picture travels from `${from}-${id}` and back */
  from?: string;
}) {
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    dialog.current?.focus({ preventScroll: true });
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !dialog.current) return;
      // Keep Tab inside the window while it is open
      const stops = [
        ...dialog.current.querySelectorAll<HTMLElement>("a[href], button"),
      ].filter((el) => el.offsetParent !== null);
      const first = stops[0];
      const last = stops[stops.length - 1];
      const at = document.activeElement;
      if (e.shiftKey && (at === first || at === dialog.current)) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && at === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    // No animation of its own: it is here so AnimatePresence waits for the
    // backdrop and the window to finish leaving.
    <motion.div className="fixed inset-0 z-[70] flex items-center justify-center px-3 sm:px-4">
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 bg-ink/40"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
      />

      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-title"
        tabIndex={-1}
        style={{ outline: "none" }}
        className="relative z-10 w-full max-w-5xl"
      >
        {/* The window. It has no transform of its own, so the picture inside can
            travel cleanly from the card it came from and back again. */}
        <motion.div
          className="stock max-h-[92vh] overflow-y-auto overscroll-contain"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
        >
          {project.images.length > 0 && (
            <Shots project={project} layoutId={`${from}-${project.id}`} />
          )}

          <div className="px-5 pt-9 pb-10 sm:px-10 sm:pt-11 sm:pb-12">
            <h3
              id="project-title"
              className={`max-w-[20ch] text-[length:var(--text-display-s)] font-light leading-[1.05] ${project.images.length ? "" : "pr-14"}`}
            >
              {project.title}
            </h3>
            {project.tagline && (
              <p className="mt-5 max-w-[38ch] font-display text-[length:var(--text-lead)] font-light leading-snug text-ink">
                {project.tagline}
              </p>
            )}

            <div className="mt-8 grid gap-x-14 gap-y-9 lg:grid-cols-[minmax(0,1fr)_17rem]">
              <div>
                <div className="max-w-[62ch] space-y-4 text-[17px] leading-relaxed text-ink-2">
                  {project.description.split("\n\n").map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
                {(project.live || project.github) && (
                  <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-2">
                    {project.live && (
                      <a href={project.live} target="_blank" rel="noopener noreferrer" className="cta">
                        <span className="cta-label">View live</span>
                        <Arrow />
                      </a>
                    )}
                    {project.github && (
                      <a href={project.github} target="_blank" rel="noopener noreferrer" className="link py-2.5">
                        See the code on GitHub
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-6">
                {project.facts && <Facts facts={project.facts} />}
                {project.role && (
                  <p className="text-[15px] leading-relaxed text-ink-2">{project.role}</p>
                )}
                <p className="text-sm leading-relaxed text-muted">
                  {project.technologies.join(", ")}
                </p>
              </div>
            </div>

            {project.highlights && (
              <div className="mt-12">
                <h4 className="font-display text-[length:var(--text-title)] text-ink">How it works</h4>
                <dl className="mt-5 grid gap-x-14 sm:grid-cols-2">
                  {project.highlights.map((h) => (
                    <div key={h.title} className="border-t border-rule pt-4 pb-7">
                      <dt className="text-[17px] font-semibold text-ink">{h.title}</dt>
                      <dd className="mt-1.5 text-[15px] leading-relaxed text-ink-2">{h.text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </motion.div>

        {/* Outside the scrolling part, and beside the window when there is room,
            so it never covers what is being read */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className={`absolute top-3 right-3 z-20 min-[1180px]:top-0 min-[1180px]:-right-14 ${roundButton}`}
          aria-label="Close project"
        >
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M1 1l12 12M13 1L1 13" />
          </svg>
        </motion.button>
      </div>
    </motion.div>
  );
}
