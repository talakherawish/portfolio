import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

// Local dev often can't reach Upstash — fall back to an in-memory counter
// so the consent flow and counter UI stay testable. Production uses Redis.
const dev = process.env.NODE_ENV === "development";
const g = globalThis as typeof globalThis & { __devVisitors?: number };

/*
 * The GitHub Pages site has no server, so it counts through this route on
 * another deployment (see COUNTER_URL in src/lib/site.ts). Browsers only let
 * it read the answer if this route says that site may: these are the pages
 * allowed to, the live one and the local preview of the Pages build.
 */
const ALLOWED_ORIGINS = new Set([
  "https://talakherawish.github.io",
  "http://localhost:4000",
]);

function cors(req: Request): Record<string, string> {
  const origin = req.headers.get("origin");
  if (!origin || !ALLOWED_ORIGINS.has(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    Vary: "Origin",
  };
}

export function OPTIONS(req: Request) {
  return new Response(null, { status: 204, headers: cors(req) });
}

// Read-only: current total, never increments
export async function GET(req: Request) {
  const headers = cors(req);
  try {
    const count = (await redis.get<number>("visitors")) ?? 0;
    return Response.json({ count }, { headers });
  } catch (error) {
    if (dev) return Response.json({ count: g.__devVisitors ?? 0 }, { headers });
    console.error("Failed to read visitor count:", error);
    return Response.json({ count: null, error: "Unavailable" }, { status: 500, headers });
  }
}

// Called once per consenting visitor; the browser cookie prevents repeats
export async function POST(req: Request) {
  const headers = cors(req);
  try {
    const count = await redis.incr("visitors");
    return Response.json({ count }, { headers });
  } catch (error) {
    if (dev) {
      g.__devVisitors = (g.__devVisitors ?? 0) + 1;
      return Response.json({ count: g.__devVisitors }, { headers });
    }
    console.error("Failed to increment visitor count:", error);
    return Response.json({ count: null, error: "Unavailable" }, { status: 500, headers });
  }
}
