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
        className="absolute inset-0 bg-black/40 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Zoomed card */}
      <motion.div
        className="relative z-10 w-full max-w-lg rounded-2xl bg-white/95 p-8 shadow-2xl backdrop-blur-xl"
        layoutId={layoutId}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-red-400 text-white shadow-md transition-colors hover:bg-red-500"
          aria-label="Close"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M1 1l12 12M13 1L1 13" />
          </svg>
        </button>

        <p className="text-sm font-medium text-slate-500">{item.date}</p>
        <h3 className="mt-1 text-2xl font-bold text-slate-800">
          {item.title}
        </h3>
        <p className="mt-1 text-sm font-medium text-slate-500">
          {item.organization}
          {item.location ? ` — ${item.location}` : ""}
        </p>
        <p className="mt-4 leading-relaxed text-slate-600">{item.description}</p>
      </motion.div>
    </motion.div>
  );
}
