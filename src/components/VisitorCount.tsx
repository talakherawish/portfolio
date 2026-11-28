"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { STATIC_SITE } from "@/lib/site";

const CONSENT_KEY = "visit-consent"; // "yes" | "no"
const COUNTED_COOKIE = "counted=1";

function alreadyCounted() {
  return document.cookie.split("; ").includes(COUNTED_COOKIE);
}

type Props = {
  /** Renders the count wherever the caller wants it (null until known). */
  children?: (count: number | null) => ReactNode;
};

export default function VisitorCount({ children }: Props) {
  const [count, setCount] = useState<number | null>(null);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // The GitHub Pages copy has no server to count with, so skip the count and banner
    if (STATIC_SITE) return;

    const consent = localStorage.getItem(CONSENT_KEY);

    if (consent === "yes" && !alreadyCounted()) {
      // consented earlier but cookie expired — count again silently
      countMe();
    } else {
      fetch("/api/visitors")
        .then((res) => res.json())
        .then((data) => setCount(typeof data.count === "number" ? data.count : null))
        .catch(() => setCount(null));
    }

    if (consent === null) {
      const t = setTimeout(() => setShowBanner(true), 2500);
      return () => clearTimeout(t);
    }
  }, []);

  const countMe = () => {
    fetch("/api/visitors", { method: "POST" })
      .then((res) => res.json())
      .then((data) => {
        if (typeof data.count === "number") {
          setCount(data.count);
          document.cookie = `${COUNTED_COOKIE}; max-age=31536000; path=/; samesite=lax`;
        }
      })
      .catch(() => {});
  };

  const accept = () => {
    localStorage.setItem(CONSENT_KEY, "yes");
    setShowBanner(false);
    if (!alreadyCounted()) countMe();
  };

  const decline = () => {
    localStorage.setItem(CONSENT_KEY, "no");
    setShowBanner(false);
  };

  return (
    <>
      {children ? children(count) : count !== null && count > 0 && (
        <p className="mt-3 text-center text-sm text-slate-500">
          Welcome, visitor number{" "}
          <span className="font-semibold text-slate-600">
            {count.toLocaleString()}
          </span>
        </p>
      )}

      <AnimatePresence>
        {showBanner && (
          <motion.div
            className="fixed bottom-5 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-slate-200 bg-white/85 p-4 shadow-xl backdrop-blur-md"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: "spring", damping: 24, stiffness: 260 }}
          >
            <p className="text-sm leading-relaxed text-slate-600">
              One tiny cookie — it only counts you as a visitor, nothing else.
              Count you in?
            </p>
            <div className="mt-3 flex gap-2">
              <button
                onClick={accept}
                className="rounded-lg bg-slate-700 px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-600"
              >
                Count me in
              </button>
              <button
                onClick={decline}
                className="rounded-lg border border-slate-200 px-4 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-50"
              >
                No thanks
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
