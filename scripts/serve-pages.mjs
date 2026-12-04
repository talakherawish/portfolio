// Serves the GitHub Pages build (./out) the way GitHub will:
// http://localhost:4000/portfolio/
// Run `npm run build:pages` first.

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..", "out");
const base = process.env.PAGES_BASE_PATH ?? "/portfolio";
const port = Number(process.env.PORT ?? 4000);

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
};

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (url.pathname === "/") {
    res.writeHead(302, { Location: `${base}/` }).end();
    return;
  }
  if (!url.pathname.startsWith(`${base}/`)) {
    res.writeHead(404).end("Not found");
    return;
  }
  let file = path.join(root, decodeURIComponent(url.pathname.slice(base.length)));
  if (!file.startsWith(root)) {
    res.writeHead(403).end();
    return;
  }
  try {
    if ((await stat(file)).isDirectory()) file = path.join(file, "index.html");
    const body = await readFile(file);
    res.writeHead(200, { "Content-Type": types[path.extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404, { "Content-Type": "text/html" }).end(await readFile(path.join(root, "404.html")).catch(() => "Not found"));
  }
}).listen(port, () => console.log(`GitHub Pages preview: http://localhost:${port}${base}/`));
