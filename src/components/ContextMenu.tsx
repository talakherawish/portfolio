"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

/*
 * The site's own right-click menu, written in Tala's handwriting.
 * Add an entry to `items` to give it a new action. Hold Shift while
 * right-clicking to get the browser's normal menu instead.
 *
 * The sky is whatever the sky is doing over Ramallah right now; there is
 * no menu for setting it to another hour. ?sky-time=hh:mm still works for
 * previewing one while building the site.
 */

type Item =
  | { kind: "action"; label: string; run: () => void }
  | { kind: "divider" };

const MENU_WIDTH = 210;

export default function ContextMenu() {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [selection, setSelection] = useState("");
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setPos(null), []);

  useEffect(() => {
    const onContextMenu = (e: MouseEvent) => {
      if (e.shiftKey) return; // escape hatch: the browser's own menu
      if (e.defaultPrevented) return; // a section (e.g. Projects) showed its own menu
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea, [contenteditable]")) return;
      e.preventDefault();
      setSelection(window.getSelection()?.toString().trim() ?? "");
      setCopied(false);
      setPos({ x: e.clientX, y: e.clientY });
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();

    window.addEventListener("contextmenu", onContextMenu);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("resize", close);
    window.addEventListener("blur", close);
    return () => {
      window.removeEventListener("contextmenu", onContextMenu);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", close);
      window.removeEventListener("resize", close);
      window.removeEventListener("blur", close);
    };
  }, [close]);

  const items: Item[] = [
    ...(selection
      ? ([
          {
            kind: "action",
            label: copied ? "Copied!" : "Copy",
            run: () => {
              navigator.clipboard?.writeText(selection);
              setCopied(true);
              setTimeout(close, 500);
            },
          },
          { kind: "divider" },
        ] as Item[])
      : []),
    { kind: "action", label: "Refresh", run: () => window.location.reload() },
    { kind: "divider" },
    {
      kind: "action",
      label: "Back to top",
      run: () => {
        close();
        window.scrollTo({ top: 0, behavior: "smooth" });
      },
    },
    {
      kind: "action",
      label: copied && !selection ? "Link copied!" : "Copy link to this page",
      run: () => {
        navigator.clipboard?.writeText(window.location.origin + window.location.pathname);
        setCopied(true);
        setTimeout(close, 600);
      },
    },
  ];

  // Keep the menu on screen
  const left = pos ? Math.min(pos.x, window.innerWidth - MENU_WIDTH - 8) : 0;
  const top = pos ? Math.min(pos.y, window.innerHeight - 180) : 0;

  const rowClass =
    "flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-base text-slate-700 transition-colors hover:bg-slate-200/60";

  return (
    <AnimatePresence>
      {pos && (
        <motion.div
          ref={menuRef}
          role="menu"
          className="fixed z-[90] rounded-xl border border-slate-200 bg-white/85 p-1.5 shadow-xl backdrop-blur-md"
          style={{ left, top, width: MENU_WIDTH }}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.12, ease: "easeOut" }}
          onContextMenu={(e) => e.preventDefault()}
        >
          {items.map((item, i) =>
            item.kind === "divider" ? (
              <div key={i} className="mx-2 my-1 h-px bg-slate-200" />
            ) : (
              <button key={i} role="menuitem" className={rowClass} onClick={item.run}>
                {item.label}
              </button>
            ),
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
