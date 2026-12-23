import Redis from "ioredis";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";
const PREFIX = "gdg-backend:";

export const redis = new Redis(REDIS_URL, {
    keyPrefix: PREFIX,
    // Add some default error handling to avoid crashing the server if Redis is down
    retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
    }
});

redis.on("error", (err) => {
    console.error(`[Redis] Error:`, err);
});

redis.on("connect", () => {
    // Not the URL: it carries the password
    console.log(`[Redis] Connected to ${redis.options.host}:${redis.options.port}`);
});

/** Adds one to a counter that disappears `ttl` seconds after its first use. */
export async function increment(key: string, ttl: number): Promise<number> {
    const count = await redis.incr(key);
    if (count === 1) await redis.expire(key, ttl);
    return count;
}

/**
 * Helper to get a key with the internal prefix already applied by ioredis
 * Note: ioredis automatically handles the prefix if configured in the constructor
 */
export const getPrefixedKey = (key: string) => key;
