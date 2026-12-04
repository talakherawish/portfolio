import { redis } from "@/lib/redis";
import { cors, preflight } from "@/lib/cors";

// Local dev often can't reach Upstash — fall back to an in-memory counter
// so the consent flow and counter UI stay testable. Production uses Redis.
const dev = process.env.NODE_ENV === "development";
const g = globalThis as typeof globalThis & { __devVisitors?: number };

export const OPTIONS = preflight;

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
