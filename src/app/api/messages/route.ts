import { redis } from "@/lib/redis";
import { cors, preflight } from "@/lib/cors";
import { clipWords } from "@/lib/site";

interface StoredMessage {
  text: string;
  timestamp: string;
}

// Local dev often can't reach Upstash — keep messages in memory so the
// note composer and /inbox stay testable. Production uses Redis.
const dev = process.env.NODE_ENV === "development";
const g = globalThis as typeof globalThis & { __devMessages?: StoredMessage[] };

export const OPTIONS = preflight;

/** Notes from one address in an hour, before the rest are turned away. */
const NOTES_PER_HOUR = 5;

export async function POST(request: Request) {
  const headers = cors(request);
  const body = await request.json().catch(() => null);
  const text = typeof body?.message === "string" ? clipWords(body.message.trim()).slice(0, 2000) : "";
  if (!text) {
    return Response.json({ error: "Message is required" }, { status: 400, headers });
  }

  const entry: StoredMessage = { text, timestamp: new Date().toISOString() };

  try {
    // The address only names the hourly tally; it is never stored with the note
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    const key = `notes-from:${ip}`;
    const sent = await redis.incr(key);
    if (sent === 1) await redis.expire(key, 3600);
    if (sent > NOTES_PER_HOUR) {
      return Response.json({ error: "Too many notes, try again later" }, { status: 429, headers });
    }
    await redis.lpush("messages", JSON.stringify(entry));
  } catch (error) {
    if (!dev) {
      console.error("Failed to store message:", error);
      return Response.json({ error: "Unavailable" }, { status: 500, headers });
    }
    g.__devMessages = [entry, ...(g.__devMessages ?? [])];
  }

  return Response.json({ success: true }, { headers });
}

export async function GET(request: Request) {
  const auth = request.headers.get("authorization");
  if (!process.env.INBOX_SECRET || auth !== `Bearer ${process.env.INBOX_SECRET}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Entries may come back as strings or already-parsed objects
    // depending on the Upstash client's auto-deserialization.
    const raw = await redis.lrange("messages", 0, 199);
    const messages = raw.map((entry) => {
      if (typeof entry === "string") {
        try {
          return JSON.parse(entry);
        } catch {
          return { text: entry, timestamp: null };
        }
      }
      return entry;
    });
    return Response.json({ messages });
  } catch (error) {
    if (dev) return Response.json({ messages: g.__devMessages ?? [] });
    console.error("Failed to read messages:", error);
    return Response.json({ error: "Unavailable" }, { status: 500 });
  }
}
