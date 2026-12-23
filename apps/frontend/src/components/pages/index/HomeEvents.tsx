"use client";

import dynamic from "next/dynamic";
import LoadError from "#/components/LoadError";
import type { EventItem } from "#/lib/lists";

// Only in the browser: the timeline is calculated with the visitor's date and window width, which the server doesn't know.
// It's below the hero, so nobody sees it appear. The empty section keeps the place for the hero's scroll button
const EventsTeaser = dynamic(() => import("./EventsTeaser"), {
    ssr: false,
    loading: () => <section id="home-events" style={{ minHeight: 600 }} />
});

export default function HomeEvents({ events }: { events: EventItem[] | null }) {
    if (!events) return <LoadError />;

    return (
        <EventsTeaser
            events={events.map((event) => ({
                slug: event.slug,
                title: event.title,
                description: event.description,
                start: event.date,
                location: event.location,
                moreInfoURL: `/events/${event.slug}`,
                joinURL: event.url
            }))}
        />
    );
}
