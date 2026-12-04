/** True in the GitHub Pages build, which has no server of its own. */
export const STATIC_SITE = process.env.NEXT_PUBLIC_STATIC_SITE === "1";

/**
 * Where the visitor counter and the anonymous notes live. Empty means this site's own /api route.
 * The GitHub Pages build sets it (the COUNTER_URL repository variable, see
 * .github/workflows/pages.yml) to a deployment that does have a server, such
 * as https://something.vercel.app, and counts and sends notes through that.
 */
export const COUNTER_URL = (process.env.NEXT_PUBLIC_COUNTER_URL ?? "").replace(/\/+$/, "");

/** True when there is a server for the counter and the notes. */
export const HAS_COUNTER = !STATIC_SITE || COUNTER_URL !== "";

/** Path of a file in /public, with the GitHub Pages sub-path in front when needed. */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;

/** The longest anonymous note, in words. */
export const NOTE_MAX_WORDS = 200;

export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/** The text cut after its NOTE_MAX_WORDS-th word, its own spacing kept. */
export function clipWords(text: string, max = NOTE_MAX_WORDS) {
  const words = text.match(/\S+\s*/g) ?? [];
  return words.length <= max ? text : words.slice(0, max).join("").trimEnd();
}
