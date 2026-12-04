import type { NextConfig } from "next";

/*
 * `npm run build:pages` builds a static copy of the site for GitHub Pages
 * (see scripts/build-pages.mjs). Pages only serves files, so that build has
 * no server: images come from resized copies made at build time (see
 * src/lib/pages-image-loader.ts) and everything lives under the repo's
 * sub-path, e.g. talakherawish.github.io/portfolio/.
 */
const pages = process.env.PAGES === "1";
const basePath = pages ? (process.env.PAGES_BASE_PATH ?? "/portfolio") : "";

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 90, 95],
    ...(pages && { loader: "custom", loaderFile: "./src/lib/pages-image-loader.ts" }),
  },
  ...(pages && {
    output: "export",
    basePath,
    trailingSlash: true,
  }),
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_STATIC_SITE: pages ? "1" : "",
  },
};

export default nextConfig;
