import type { api } from "#/lib/eden";
import { serverApi } from "#/lib/eden-server";

export type Article = NonNullable<Awaited<ReturnType<typeof api.articles.get>>["data"]>["items"][number];
export type FullArticle = NonNullable<Awaited<ReturnType<ReturnType<typeof api.articles>["get"]>>["data"]>;
export type ArticleType = Article["type"];
export type EventItem = NonNullable<Awaited<ReturnType<typeof api.events.get>>["data"]>["items"][number];

/** The items of a list, or null when it couldn't be loaded: the page then says so instead of looking empty. */
async function items<T>(request: Promise<{ data: { items: T[] } | null; error: unknown }>): Promise<T[] | null> {
    try {
        const { data, error } = await request;
        if (error) throw error;
        return data?.items ?? null;
    } catch (error) {
        console.error("Failed to load a list:", error);
        return null;
    }
}

export const getArticles = (type: ArticleType) => items(serverApi.articles.get({ query: { type, pageSize: 100 } }));
export const getEvents = (dateStatus: "upcoming" | "past") => items(serverApi.events.get({ query: { dateStatus, pageSize: 50 } }));
