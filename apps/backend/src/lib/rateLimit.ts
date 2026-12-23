import { redis } from "./redis";

/** Counts a use of `name` by this visitor and tells whether they went over `max` in `seconds`. Lets everyone through if Redis is down. */
export async function rateLimited(headers: Headers, name: string, max: number, seconds: number): Promise<boolean> {
    // Set by our nginx. The first entry of x-forwarded-for is whatever the visitor sent, so it can't be used here
    const ip = headers.get("x-real-ip") || headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
    const key = `rate:${name}:${ip}`;
    try {
        const uses = await redis.incr(key);
        if (uses === 1) await redis.expire(key, seconds);
        return uses > max;
    } catch {
        return false;
    }
}
