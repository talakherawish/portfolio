import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

// Local dev often can't reach Upstash — fall back to an in-memory counter
// so the consent flow and counter UI stay testable. Production uses Redis.
const dev = process.env.NODE_ENV === "development";
const g = globalThis as typeof globalThis & { __devVisitors?: number };

// Read-only: current total, never increments
export async function GET() {
  try {
    const count = (await redis.get<number>("visitors")) ?? 0;
    return Response.json({ count });
  } catch (error) {
    if (dev) return Response.json({ count: g.__devVisitors ?? 0 });
    console.error("Failed to read visitor count:", error);
    return Response.json({ count: null, error: "Unavailable" }, { status: 500 });
  }
}

// Called once per consenting visitor; the browser cookie prevents repeats
export async function POST() {
  try {
    const count = await redis.incr("visitors");
    return Response.json({ count });
  } catch (error) {
    if (dev) {
      g.__devVisitors = (g.__devVisitors ?? 0) + 1;
      return Response.json({ count: g.__devVisitors });
    }
    console.error("Failed to increment visitor count:", error);
    return Response.json({ count: null, error: "Unavailable" }, { status: 500 });
  }
}
