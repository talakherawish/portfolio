"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { COUNTER_URL, HAS_COUNTER } from "@/lib/site";

const CONSENT_KEY = "visit-consent"; // "yes" | "no"
const COUNTED_COOKIE = "counted=1";
const API = `${COUNTER_URL}/api/visitors`;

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

  const countMe = () => {
    fetch(API, { method: "POST" })
      .then((res) => res.json())
      .then((data) => {
        if (typeof data.count === "number") {
          setCount(data.count);
          document.cookie = `${COUNTED_COOKIE}; max-age=31536000; path=/; samesite=lax`;
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    // Nowhere to count (a static copy with no counter set up): no count, no banner
    if (!HAS_COUNTER) return;

    const consent = localStorage.getItem(CONSENT_KEY);

    if (consent === "yes" && !alreadyCounted()) {
      // consented earlier but cookie expired — count again silently
      countMe();
    } else {
      fetch(API)
        .then((res) => res.json())
        .then((data) => setCount(typeof data.count === "number" ? data.count : null))
        .catch(() => setCount(null));
    }

    if (consent === null) {
      const t = setTimeout(() => setShowBanner(true), 2500);
      return () => clearTimeout(t);
    }
  }, []);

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
            className="stock fixed bottom-5 left-5 z-[60] w-[calc(100%-2.5rem)] max-w-sm p-5"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: "spring", damping: 24, stiffness: 260 }}
          >
            <p className="text-[15px] leading-relaxed text-ink-2">
              One tiny cookie: it only counts you as a visitor, nothing else.
              Count you in?
            </p>
            <div className="mt-4 flex items-center gap-5">
              <button
                onClick={accept}
                className="btn min-h-11 px-5 text-sm"
              >
                Count me in
              </button>
              <button
                onClick={decline}
                className="link min-h-11 text-sm"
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
