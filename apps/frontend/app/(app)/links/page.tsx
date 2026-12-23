import LinksPage from "#/components/pages/links/LinksPage";
import { getEvents } from "#/lib/lists";

export default async function LinksIndexPage() {
    const upcoming = (await getEvents("upcoming")) ?? [];
    const [nextEvent] = upcoming.sort((a, b) => a.date.getTime() - b.date.getTime());
    return <LinksPage nextEvent={nextEvent} />;
}
