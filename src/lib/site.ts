/** True in the GitHub Pages build, which has no server of its own. */
export const STATIC_SITE = process.env.NEXT_PUBLIC_STATIC_SITE === "1";

/**
 * Where the visitor counter lives. Empty means this site's own /api route.
 * The GitHub Pages build sets it (the COUNTER_URL repository variable, see
 * .github/workflows/pages.yml) to a deployment that does have a server, such
 * as https://something.vercel.app, and counts through that.
 */
export const COUNTER_URL = (process.env.NEXT_PUBLIC_COUNTER_URL ?? "").replace(/\/+$/, "");

/** True when there is a counter to talk to. */
export const HAS_COUNTER = !STATIC_SITE || COUNTER_URL !== "";

/** Path of a file in /public, with the GitHub Pages sub-path in front when needed. */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
