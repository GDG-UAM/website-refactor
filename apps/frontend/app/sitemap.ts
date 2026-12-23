import type { MetadataRoute } from "next";
import { serverApi } from "#/lib/eden-server";
import { dataOrNull } from "#/lib/apiData";

const SITE = "https://gdguam.es";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [blog, newsletter, past, upcoming] = await Promise.all([
        serverApi.articles.get({ query: { type: "blog", pageSize: 100 } }).then(dataOrNull),
        serverApi.articles.get({ query: { type: "newsletter", pageSize: 100 } }).then(dataOrNull),
        serverApi.events.get({ query: { dateStatus: "past", pageSize: 100 } }).then(dataOrNull),
        serverApi.events.get({ query: { dateStatus: "upcoming", pageSize: 100 } }).then(dataOrNull)
    ]);

    return [
        ...["", "/events", "/newsletter", "/blog", "/about", "/contact", "/links"].map((path) => ({ url: SITE + path })),
        ...[...(blog?.items ?? []), ...(newsletter?.items ?? [])].map(({ type, slug, publishedAt }) => ({
            url: `${SITE}/${type}/${slug}`,
            lastModified: publishedAt ?? undefined
        })),
        // Events with a blogUrl only redirect to that page
        ...[...(upcoming?.items ?? []), ...(past?.items ?? [])].filter((event) => !event.blogUrl).map(({ slug }) => ({ url: `${SITE}/events/${slug}` }))
    ];
}
