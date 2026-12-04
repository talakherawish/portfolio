/*
 * The GitHub Pages site has no server, so it reaches the API routes on
 * another deployment (see COUNTER_URL in src/lib/site.ts). Browsers only let
 * it read the answers if the route says that site may: these are the pages
 * allowed to, the live one and the local preview of the Pages build.
 */
const ALLOWED_ORIGINS = new Set([
  "https://talakherawish.github.io",
  "http://localhost:4000",
]);

export function cors(req: Request): Record<string, string> {
  const origin = req.headers.get("origin");
  if (!origin || !ALLOWED_ORIGINS.has(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

/** The answer to a browser's preflight check. */
export function preflight(req: Request) {
  return new Response(null, { status: 204, headers: cors(req) });
}
