import { Redis } from "@upstash/redis";

/*
 * Upstash keys under either name: UPSTASH_* when copied from the Upstash
 * console, KV_REST_API_* when the database is connected through Vercel's
 * Storage tab.
 */
export const redis = new Redis({
  url: (process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL)!,
  token: (process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN)!,
});
