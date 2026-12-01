"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getTimes } from "suncalc";
import { SKY_LAT, SKY_LON, SKY_TIME_ZONE, useSearchParam } from "@/components/sky/LiveSky";

/*
 * The site's own right-click menu, written in Tala's handwriting.
 * Add an entry to `items` to give it a new action. Hold Shift while
 * right-clicking to get the browser's normal menu instead.
 */

type Item =
  | { kind: "action"; label: string; hint?: string; run: () => void }
  | { kind: "submenu"; label: string; items: { label: string; checked?: boolean; run: () => void }[] }
  | { kind: "divider" };

const MENU_WIDTH = 210;

const hhmm = new Intl.DateTimeFormat("en-GB", {
  timeZone: SKY_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** hh:mm in Ramallah for a suncalc time (which can be missing), else a fallback. */
const at = (d: Date | null, fallback: string) =>
  d && !isNaN(d.getTime()) ? hhmm.format(d) : fallback;

/** Reload the page showing the sky at `time` (hh:mm in Ramallah), or live when null. */
function viewSkyAt(time: string | null) {
  const url = new URL(window.location.href);
  if (time) url.searchParams.set("sky-time", time);
  else url.searchParams.delete("sky-time");
  url.searchParams.delete("sky-speed");
  window.location.href = url.toString();
}

export default function ContextMenu() {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [selection, setSelection] = useState("");
  const [subOpen, setSubOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const skyTime = useSearchParam("sky-time");

  const close = useCallback(() => {
    setPos(null);
    setSubOpen(false);
  }, []);

  useEffect(() => {
    const onContextMenu = (e: MouseEvent) => {
      if (e.shiftKey) return; // escape hatch: the browser's own menu
      if (e.defaultPrevented) return; // a section (e.g. Projects) showed its own menu
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea, [contenteditable]")) return;
      e.preventDefault();
      setSelection(window.getSelection()?.toString().trim() ?? "");
      setCopied(false);
      setSubOpen(false);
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

  // Today's real sunrise / noon / sunset over Ramallah, for the View menu
  const sun = getTimes(new Date(), SKY_LAT, SKY_LON);
  const skyViews = [
    { label: "My sky, live", time: null },
    { label: "Sunrise", time: at(sun.sunrise, "06:30") },
    { label: "Midday", time: at(sun.solarNoon, "12:00") },
    { label: "Golden hour", time: at(sun.goldenHour, "16:00") },
    { label: "Sunset", time: at(sun.sunset, "17:00") },
    { label: "Night", time: "22:00" },
  ];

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
    {
      kind: "submenu",
      label: "View",
      items: skyViews.map((v) => ({
        label: v.label,
        checked: v.time === null ? !skyTime : skyTime === v.time,
        run: () => viewSkyAt(v.time),
      })),
    },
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

  // Keep the menu (and its submenu) on screen
  const left = pos ? Math.min(pos.x, window.innerWidth - MENU_WIDTH - 8) : 0;
  const top = pos ? Math.min(pos.y, window.innerHeight - 260) : 0;
  const subOnLeft = pos ? left + MENU_WIDTH * 2 + 8 > window.innerWidth : false;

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
          {items.map((item, i) => {
            if (item.kind === "divider")
              return <div key={i} className="mx-2 my-1 h-px bg-slate-200" />;

            if (item.kind === "submenu")
              return (
                <div
                  key={i}
                  className="relative"
                  onMouseEnter={() => setSubOpen(true)}
                  onMouseLeave={() => setSubOpen(false)}
                >
                  <button
                    role="menuitem"
                    aria-haspopup="menu"
                    aria-expanded={subOpen}
                    className={rowClass}
                    onClick={() => setSubOpen((o) => !o)}
                  >
                    {item.label}
                    <span className="text-slate-400">{subOnLeft ? "‹" : "›"}</span>
                  </button>
                  {subOpen && (
                    <div
                      role="menu"
                      className={`absolute top-0 rounded-xl border border-slate-200 bg-white/90 p-1.5 shadow-xl backdrop-blur-md ${
                        subOnLeft ? "right-full mr-1" : "left-full ml-1"
                      }`}
                      style={{ width: MENU_WIDTH }}
                    >
                      {item.items.map((sub) => (
                        <button
                          key={sub.label}
                          role="menuitemradio"
                          aria-checked={!!sub.checked}
                          className={rowClass}
                          onClick={sub.run}
                        >
                          {sub.label}
                          {sub.checked && <span className="text-slate-500">✓</span>}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );

            return (
              <button key={i} role="menuitem" className={rowClass} onClick={item.run}>
                {item.label}
              </button>
            );
          })}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
