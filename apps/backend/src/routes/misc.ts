import { Elysia, t } from "elysia";
import { rateLimited } from "../lib/rateLimit";
import { safeFetch } from "../lib/safeFetch";

export const miscRoutes = new Elysia({ prefix: "/misc" }).get(
    "/pageTitle",
    async ({ query: { url }, request, set }) => {
        if (await rateLimited(request.headers, "pageTitle", 60, 60)) {
            set.status = 429;
            return { error: "Too many requests" };
        }

        try {
            const response = await safeFetch(url, {
                headers: {
                    "User-Agent": "Mozilla/5.0 (compatible; GDG-UAM-Bot/1.0; +https://gdguam.es)"
                },
                signal: AbortSignal.timeout(5000)
            });

            if (!response.ok) {
                set.status = 404;
                return { error: "Failed to fetch page" };
            }

            const reader = response.body?.getReader();
            if (!reader) {
                set.status = 500;
                return { error: "Failed to read response body" };
            }

            const chunks: Uint8Array[] = [];
            let totalLength = 0;
            const MAX_SIZE = 1 * 1024 * 1024; // 1MB

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                if (value) {
                    if (totalLength + value.length > MAX_SIZE) {
                        chunks.push(value.slice(0, MAX_SIZE - totalLength));
                        totalLength = MAX_SIZE;
                        await reader.cancel();
                        break;
                    }
                    chunks.push(value);
                    totalLength += value.length;
                }
            }

            const html = Buffer.concat(chunks).toString("utf-8");
            let title: string | null = null;
            const ogTitleMatch = html.match(/<meta\s+property=["']og:title["']\s+content=["']([^"']+)["']/i);
            if (ogTitleMatch) title = ogTitleMatch[1];

            if (!title) {
                const twitterTitleMatch = html.match(/<meta\s+name=["']twitter:title["']\s+content=["']([^"']+)["']/i);
                if (twitterTitleMatch) title = twitterTitleMatch[1];
            }

            if (!title) {
                const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
                if (titleMatch) title = titleMatch[1];
            }

            if (!title) {
                set.status = 404;
                return { error: "No title found" };
            }

            title = title
                .replace(/&amp;/g, "&")
                .replace(/&lt;/g, "<")
                .replace(/&gt;/g, ">")
                .replace(/&quot;/g, '"')
                .replace(/&#39;/g, "'")
                .replace(/&nbsp;/g, " ")
                .trim();

            return { title };
        } catch (error) {
            console.error("Error fetching page title:", error);
            set.status = 500;
            return { error: "Failed to fetch page title" };
        }
    },
    {
        query: t.Object({
            url: t.String({ minLength: 1, maxLength: 2000 })
        }),
        response: {
            200: t.Object({ title: t.String() }),
            404: t.Object({ error: t.String() }),
            429: t.Object({ error: t.String() }),
            500: t.Object({ error: t.String() })
        },
        detail: {
            tags: ["Misc"]
        }
    }
);
