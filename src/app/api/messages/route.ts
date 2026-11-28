import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

interface StoredMessage {
  text: string;
  timestamp: string;
}

// Local dev often can't reach Upstash — keep messages in memory so the
// phone widget and /inbox stay testable. Production uses Redis.
const dev = process.env.NODE_ENV === "development";
const g = globalThis as typeof globalThis & { __devMessages?: StoredMessage[] };

export async function POST(request: Request) {
  const { message } = await request.json();
  if (!message || typeof message !== "string" || !message.trim()) {
    return Response.json({ error: "Message is required" }, { status: 400 });
  }

  const entry: StoredMessage = {
    text: message.trim().slice(0, 2000),
    timestamp: new Date().toISOString(),
  };

  try {
    await redis.lpush("messages", JSON.stringify(entry));
  } catch (error) {
    if (!dev) throw error;
    g.__devMessages = [entry, ...(g.__devMessages ?? [])];
  }

  return Response.json({ success: true });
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
