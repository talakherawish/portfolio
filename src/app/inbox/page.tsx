"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface InboxMessage {
  text: string;
  timestamp: string | null;
}

function formatTime(iso: string | null) {
  if (!iso) return "sometime";
  const date = new Date(iso);
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} d ago`;
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
  });
}

export default function Inbox() {
  const [secret, setSecret] = useState("");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<InboxMessage[] | null>(null);
  const [status, setStatus] = useState<"locked" | "loading" | "open" | "error">(
    "locked"
  );

  const load = async (key: string) => {
    setStatus("loading");
    try {
      const res = await fetch("/api/messages", {
        headers: { Authorization: `Bearer ${key}` },
      });
      if (res.status === 401) {
        localStorage.removeItem("inbox-secret");
        setStatus("locked");
        setMessages(null);
        return;
      }
      if (!res.ok) throw new Error();
      const data = await res.json();
      setMessages(data.messages);
      localStorage.setItem("inbox-secret", key);
      setSecret(key);
      setStatus("open");
    } catch {
      setStatus("error");
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem("inbox-secret");
    if (saved) load(saved);
  }, []);

  return (
    <div className="relative min-h-screen">
      <div
        className="fixed inset-0 -z-10"
        style={{
          background:
            "linear-gradient(180deg, var(--color-letter) 0%, var(--color-letter-mid) 40%, var(--color-letter-light) 100%)",
        }}
      />

      <main className="mx-auto max-w-xl px-6 py-24">
        <motion.h1
          className="text-4xl font-bold text-slate-800"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          Inbox
        </motion.h1>
        <p className="mt-2 text-sm text-slate-500">
          Anonymous notes left on the hanging phone.
        </p>

        {status !== "open" ? (
          <motion.form
            className="mt-10 flex gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (input.trim()) load(input.trim());
            }}
          >
            <input
              type="password"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Passphrase"
              className="flex-1 rounded-lg border border-slate-200 bg-white/60 px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 backdrop-blur-sm focus:border-slate-300 focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              disabled={status === "loading"}
              className="rounded-lg bg-slate-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-600 disabled:opacity-50"
            >
              {status === "loading" ? "Opening…" : "Open"}
            </button>
          </motion.form>
        ) : null}

        {status === "error" && (
          <p className="mt-4 text-sm text-red-400">
            Couldn&apos;t reach the inbox — try again in a moment.
          </p>
        )}

        {status === "open" && messages && (
          <div className="mt-10 space-y-3">
            {messages.length === 0 && (
              <p className="text-sm text-slate-500">
                Nothing yet. The phone is waiting for its first ring.
              </p>
            )}
            {messages.map((m, i) => (
              <motion.div
                key={i}
                className="rounded-xl border border-slate-200 bg-white/60 p-4 backdrop-blur-sm"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.04, 0.5), duration: 0.4 }}
              >
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                  {m.text}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  {formatTime(m.timestamp)}
                </p>
              </motion.div>
            ))}
            <div className="pt-4">
              <button
                onClick={() => load(secret)}
                className="text-xs font-medium text-slate-500 underline-offset-2 hover:underline"
              >
                Refresh
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
