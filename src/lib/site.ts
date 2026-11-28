/** True in the GitHub Pages build, which has no server (no visitor counter). */
export const STATIC_SITE = process.env.NEXT_PUBLIC_STATIC_SITE === "1";

/** Path of a file in /public, with the GitHub Pages sub-path in front when needed. */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
