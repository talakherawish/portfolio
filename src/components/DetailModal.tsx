"use client";

import { useCallback, useEffect } from "react";
import { motion } from "framer-motion";

export interface DetailItem {
  date: string;
  title: string;
  organization: string;
  location?: string;
  description: string;
}

export default function DetailModal({
  item,
  layoutId,
  onClose,
}: {
  item: DetailItem;
  layoutId: string;
  onClose: () => void;
}) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [handleKeyDown]);

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-center justify-center px-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-ink/40"
        onClick={onClose}
      />

      {/* Zoomed card */}
      <motion.div
        className="stock stock-frame relative z-10 w-full max-w-xl p-10 sm:p-12"
        layoutId={layoutId}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 z-10 flex h-11 w-11 items-center justify-center rounded-[3px] border border-ink/30 bg-card text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
          aria-label="Close"
        >
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M1 1l12 12M13 1L1 13" />
          </svg>
        </button>

        <p className="pr-12 text-sm tabular-nums text-muted">{item.date}</p>
        <h3 className="mt-3 pr-12 text-[length:var(--text-display-s)] font-light leading-[1.05]">
          {item.title}
        </h3>
        <p className="mt-3 text-[15px] text-ink-2">
          {item.organization}
          {item.location ? `, ${item.location}` : ""}
        </p>
        <p className="mt-6 border-t border-rule pt-6 text-[17px] leading-relaxed text-ink-2">
          {item.description}
        </p>
      </motion.div>
    </motion.div>
  );
}
