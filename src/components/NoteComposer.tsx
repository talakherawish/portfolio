"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useAnimate, useReducedMotion } from "framer-motion";
import { COUNTER_URL, HAS_COUNTER, NOTE_MAX_WORDS, clipWords, countWords } from "@/lib/site";

/*
 * An anonymous note to Tala, written on a sheet of white paper in her hand.
 * Sending folds the sheet into a paper plane and throws it off the screen.
 *
 * The paper itself is an SVG of four facets (two halves of the sheet and the
 * two top corners). Folding is those facets' outlines changing shape, the
 * way the corners of a real sheet swing over: flat sheet, corners to the
 * middle, edges to the middle, then the plane with its wings spread.
 */

const API = `${COUNTER_URL}/api/messages`;

type Pt = [number, number];
const path = (pts: Pt[]) => `M${pts.map(([x, y]) => `${x} ${y}`).join(" L")} Z`;

// The sheet spans x -40..40, y -52..52 (10:13, the sheet's own proportions)
const FOLDS: Record<"bodyL" | "bodyR" | "flapL" | "flapR", string[]> = {
  bodyL: [
    path([[0, -52], [-40, -12], [-40, 52], [0, 52]]),
    path([[0, -52], [-40, -12], [-40, 52], [0, 52]]),
    path([[0, -52], [-17, -2], [-17, 52], [0, 52]]),
    path([[0, -52], [-34, 42], [-5, 36], [0, 40]]),
  ],
  bodyR: [
    path([[0, -52], [40, -12], [40, 52], [0, 52]]),
    path([[0, -52], [40, -12], [40, 52], [0, 52]]),
    path([[0, -52], [17, -2], [17, 52], [0, 52]]),
    path([[0, -52], [34, 42], [5, 36], [0, 40]]),
  ],
  flapL: [
    path([[0, -52], [-40, -52], [-40, -12], [-40, -12]]),
    path([[0, -52], [0, -12], [-40, -12], [-40, -12]]),
    path([[0, -52], [0, 30], [-17, -2], [-17, -2]]),
    path([[0, -52], [-5, 36], [-3, 49], [0, 44]]),
  ],
  flapR: [
    path([[0, -52], [40, -52], [40, -12], [40, -12]]),
    path([[0, -52], [0, -12], [40, -12], [40, -12]]),
    path([[0, -52], [0, 30], [17, -2], [17, -2]]),
    path([[0, -52], [5, 36], [3, 49], [0, 44]]),
  ],
};

const PAPER = "#fffefb";
const FOLDED = ["#fffefb", "#f1f3f7", "#eceff5", "#dde2ea"]; // a corner's back, more in shadow each fold

type Phase = "writing" | "folding" | "sent" | "failed";

export default function NoteComposer() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  if (!HAS_COUNTER) return null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className="note-ps group mt-8 block min-h-12 text-left text-ink"
        aria-haspopup="dialog"
      >
        <span className="hand text-[clamp(1.5rem,1.2vw+1.1rem,1.875rem)] leading-snug">
          P.S. <span className="note-ps-line">click here to leave me a</span>{" "}
          <span className="whitespace-nowrap">
          <span className="note-ps-line">note</span>
          <svg
            aria-hidden="true"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="ml-2 inline-block align-[-0.1em] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:-rotate-12"
          >
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z" />
            <path d="M14.5 5.5l3 3" />
          </svg>
          </span>
        </span>
      </button>

      {/* On <body>, so no transformed ancestor can trap the full-screen layer */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <Composer
                onClose={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
              />
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}

function Composer({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<Phase>("writing");
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduceMotion = useReducedMotion();
  const words = countWords(text);
  const busy = phase === "folding" || phase === "sent";

  const close = useCallback(() => {
    if (phase !== "folding") onClose();
  }, [phase, onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [close]);

  // After the plane is gone, say so for a moment, then put the page back
  useEffect(() => {
    if (phase !== "sent") return;
    const t = setTimeout(onClose, 2800);
    return () => clearTimeout(t);
  }, [phase, onClose]);

  const onChange = (value: string) => {
    // Past the limit, the extra words simply don't land on the paper
    setText(countWords(value) > NOTE_MAX_WORDS ? clipWords(value) : value);
  };

  const fold = async () => {
    const flaps = ["flapL", "flapR"] as const;
    const all = ["bodyL", "bodyR", "flapL", "flapR"] as const;

    await animate(".note-ink", { opacity: 0 }, { duration: 0.25 });
    animate(".note-whole", { opacity: 0 }, { duration: 0.2 });
    await animate(".note-plane", { scale: 0.42 }, { duration: 0.5, ease: [0.16, 1, 0.3, 1] });

    // Corners to the middle, then the long edges, then the wings open
    for (const [i, facets, duration] of [
      [1, flaps, 0.38],
      [2, all, 0.38],
      [3, all, 0.42],
    ] as const) {
      await Promise.all(
        facets.map((f) =>
          animate(
            `.facet-${f}`,
            { d: FOLDS[f][i], fill: f.startsWith("flap") ? FOLDED[i] : PAPER },
            { duration, ease: [0.45, 0, 0.25, 1] }
          )
        )
      );
    }

    // Aim up and to the right, draw back a touch, and throw
    await animate(".note-plane", { rotate: 62, x: -16, y: 18 }, { duration: 0.32, ease: [0.3, 0, 0.2, 1] });
    await animate(
      ".note-plane",
      { x: window.innerWidth * 0.85, y: -window.innerHeight * 0.95, scale: 0.18, rotate: 50 },
      { duration: 0.85, ease: [0.55, 0, 0.8, 0.3] }
    );
  };

  const unfold = () => {
    animate(".note-plane", { scale: 1, rotate: 0, x: 0, y: 0 }, { duration: 0 });
    for (const f of ["bodyL", "bodyR", "flapL", "flapR"] as const) {
      animate(`.facet-${f}`, { d: FOLDS[f][0], fill: PAPER }, { duration: 0 });
    }
    animate(".note-whole", { opacity: 1 }, { duration: 0 });
    animate(".note-ink", { opacity: 1 }, { duration: 0.3 });
  };

  const send = async () => {
    const message = text.trim();
    if (!message || busy) return;
    setPhase("folding");

    const delivered = fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    })
      .then((res) => res.ok)
      .catch(() => false);

    const [ok] = await Promise.all([
      delivered,
      reduceMotion ? animate(".note-plane", { opacity: 0 }, { duration: 0.3 }) : fold(),
    ]);

    if (ok) {
      setPhase("sent");
    } else {
      if (reduceMotion) animate(".note-plane", { opacity: 1 }, { duration: 0.3 });
      else unfold();
      setPhase("failed");
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-hidden px-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      role="dialog"
      aria-modal="true"
      aria-label="Leave Tala an anonymous note"
    >
      <div className="absolute inset-0 bg-[#0b1226]/45" onClick={close} />

      <AnimatePresence>
        {phase === "sent" && (
          <motion.p
            className="hand absolute z-10 px-6 text-center text-[clamp(1.75rem,3vw,2.5rem)] leading-tight text-white"
            style={{ textShadow: "0 0 18px rgb(6 10 28 / 0.6)" }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            role="status"
          >
            It’s on its way to me. Thank you.
          </motion.p>
        )}
      </AnimatePresence>

      <motion.div
        ref={scope}
        className="relative z-10"
        initial={{ y: 60, rotate: -2, opacity: 0 }}
        animate={{ y: 0, rotate: 0, opacity: 1 }}
        exit={phase === "sent" ? { opacity: 0 } : { y: 40, opacity: 0 }}
        transition={{ type: "spring", damping: 26, stiffness: 240 }}
      >
        <div className="note-plane relative" style={{ width: "var(--note-w)", aspectRatio: "10 / 13" }}>
          {/* The paper, which is also the plane */}
          <svg
            aria-hidden="true"
            viewBox="-40 -52 80 104"
            className="absolute inset-0 h-full w-full overflow-visible"
            style={{ filter: "drop-shadow(0 18px 30px rgb(10 16 36 / 0.28)) drop-shadow(0 2px 3px rgb(10 16 36 / 0.12))" }}
          >
            {(["bodyL", "bodyR", "flapL", "flapR"] as const).map((f) => (
              <path
                key={f}
                className={`facet-${f}`}
                d={FOLDS[f][0]}
                fill={PAPER}
                stroke={f.startsWith("flap") ? "#d3d9e3" : "#e3e7ee"}
                strokeWidth="1"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <rect className="note-whole" x="-40" y="-52" width="80" height="104" fill={PAPER} />
          </svg>

          {/* What's written on it */}
          <div className="note-ink absolute inset-0 flex flex-col px-[8%] pt-[7%] pb-[6%]">
            <div className="flex items-start justify-between gap-4">
              <p className="hand text-[length:var(--note-size)] leading-none text-[#22304f]">Dear Tala,</p>
              <button
                type="button"
                onClick={close}
                disabled={busy}
                className="-mt-2 -mr-2 flex h-11 w-11 flex-none items-center justify-center rounded-full text-[#64748b] transition-colors hover:bg-[#f1f5f9] hover:text-[#1e293b]"
                aria-label="Close"
              >
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M1 1l12 12M13 1L1 13" />
                </svg>
              </button>
            </div>

            <textarea
              autoFocus
              value={text}
              onChange={(e) => onChange(e.target.value)}
              readOnly={busy}
              placeholder="write anything…"
              aria-label="Your note"
              className="note-lines hand mt-[0.4em] min-h-0 w-full flex-1 resize-none bg-transparent text-[length:var(--note-size)] text-[#22304f] outline-none placeholder:text-[#22304f]/35"
            />

            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
              <p className="text-[13px] leading-snug text-[#64748b]" aria-live="polite">
                {phase === "failed" ? (
                  <span className="text-[#9a3b2e]">That one didn’t take off. Try again in a bit?</span>
                ) : (
                  <>
                    <span className={`tabular-nums ${words >= NOTE_MAX_WORDS ? "text-[#1e293b]" : ""}`}>
                      {words} / {NOTE_MAX_WORDS} words
                    </span>
                    <span className="hidden sm:inline"> · sent without your name</span>
                  </>
                )}
              </p>
              <button
                type="button"
                onClick={send}
                disabled={!text.trim() || busy}
                className="cta text-[#1e293b] disabled:opacity-35"
              >
                <span className="cta-label">Fold &amp; send</span>
                <svg aria-hidden="true" className="cta-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
                  <path d="M21.5 2.5L2.5 10l7 3 3 7z" />
                  <path d="M21.5 2.5L9.5 13" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
