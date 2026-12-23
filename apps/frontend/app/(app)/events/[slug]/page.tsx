import { buildSectionMetadata } from "#/lib/metadata";
import LocalTimeWithSettings from "#/components/LocalTimeWithSettings";
import Link from "next/link";
import CoverImage from "#/components/CoverImage";
import { renderMarkdown } from "#/lib/markdown";
import MarkdownContent from "#/components/markdown/MarkdownContent";
import { redirect, notFound } from "next/navigation";
import * as m from "#/paraglide/messages";
import { serverApi } from "#/lib/eden-server";
import { dataOrNull } from "#/lib/apiData";
import { cache } from "react";
import PageReveal from "#/components/PageReveal";
import { ExternalLinkIcon } from "#/components/ExternalLinkIcon";

export const revalidate = 60;

const getEventData = cache(async (slug: string) => {
    return dataOrNull(await serverApi.events({ id: slug }).get());
});

function isValidSlug(slug: string) {
    return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export async function generateMetadata(context: { params: Promise<{ slug: string }> }) {
    const { slug: raw } = await context.params;
    const slug = decodeURIComponent(raw).trim().toLowerCase();
    if (!isValidSlug(slug)) return buildSectionMetadata("events");
    const event = await getEventData(slug);
    if (!event) return buildSectionMetadata("events");
    const entityName = event.title || "";
    const description = (event.description || "").slice(0, 160);
    return buildSectionMetadata("events", entityName, description);
}

export default async function EventPublicPage(context: { params: Promise<{ slug: string }> }) {
    const { slug: raw } = await context.params;
    const slug = decodeURIComponent(raw).trim().toLowerCase();
    if (!isValidSlug(slug)) {
        notFound();
    }

    const event = await getEventData(slug);
    if (!event) {
        // Not found or not published -> 404 (use app's not-found)
        notFound();
    }

    // If a blogUrl is provided, redirect to that page instead of showing the event page
    if (event.blogUrl) {
        if (event.blogUrl.startsWith("#")) notFound();
        redirect(event.blogUrl);
    }

    const iso = event.date.toISOString();
    const { html } = await renderMarkdown(event.markdownContent);

    return (
        <div
            style={{
                padding: "40px 32px 80px",
                maxWidth: "900px",
                width: "100%",
                margin: "0 auto"
            }}
        >
            <PageReveal>
                <article>
                    <h1 style={{ fontSize: 32, fontWeight: 800, lineHeight: 1.2, marginBottom: 8 }}>{event.title}</h1>
                    <div style={{ color: "var(--google-light-gray)", marginBottom: 16 }}>
                        <LocalTimeWithSettings iso={iso} dateOnly={false} />
                        {event.location ? <> · {event.location}</> : null}
                    </div>
                    {event.image ? (
                        <div
                            style={{
                                display: "flex",
                                width: "100%",
                                maxHeight: 360,
                                marginBottom: 16,
                                borderRadius: "var(--radius-lg)",
                                overflow: "hidden",
                                aspectRatio: event.imageWidth && event.imageHeight ? `${event.imageWidth} / ${event.imageHeight}` : "16 / 9"
                            }}
                        >
                            <CoverImage
                                src={event.image}
                                alt={event.title}
                                width={event.imageWidth}
                                height={event.imageHeight}
                                blurHash={event.imageBlurHash}
                                style={{
                                    objectFit: "cover",
                                    width: "100%",
                                    height: "100%",
                                    borderRadius: "var(--radius-lg)"
                                }}
                            />
                        </div>
                    ) : null}
                    <MarkdownContent html={html} />
                    {event.url ? (
                        <div style={{ marginTop: 20 }}>
                            <Link href={event.url} target="_blank" rel="noopener noreferrer" style={{ color: "#2563eb", fontWeight: 600 }}>
                                <span>
                                    {m["events.registerMoreInfo"]()}
                                    <ExternalLinkIcon />
                                </span>
                            </Link>
                        </div>
                    ) : null}
                </article>
            </PageReveal>
        </div>
    );
}
