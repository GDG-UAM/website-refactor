import { increment } from "./redis";

/** Counts a use of `name` by this visitor and tells whether they went over `max` in `seconds`. Lets everyone through if Redis is down. */
export async function rateLimited(headers: Headers, name: string, max: number, seconds: number): Promise<boolean> {
    // Set by our nginx. The first entry of x-forwarded-for is whatever the visitor sent, so it can't be used here
    const ip = headers.get("x-real-ip") || headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
    try {
        return (await increment(`rate:${name}:${ip}`, seconds)) > max;
    } catch {
        return false;
    }
}
