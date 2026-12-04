/*
 * Image loader for the GitHub Pages build, which has no image server.
 *
 * Without one every photo went out at full size: 1200×1600 prints shown
 * 240px wide in the camera roll, 1600×1000 screenshots in 112px folders.
 * Decoding those as they scrolled into view is what made the page stutter.
 * scripts/build-pages.mjs now writes smaller WebP copies at these widths
 * into out/_sized/, and this picks the smallest one that is wide enough.
 * Anything wider than the largest copy gets the original.
 */

// Keep in step with SIZED_WIDTHS in scripts/build-pages.mjs
export const SIZED_WIDTHS = [256, 384, 640, 1080];

export default function pagesImageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (!/\.(jpe?g|png)$/i.test(src)) return src;
  const w = SIZED_WIDTHS.find((x) => x >= width);
  if (!w) return src;
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const rest = base && src.startsWith(base) ? src.slice(base.length) : src;
  return `${base}/_sized/${w}${rest}.webp`;
}
