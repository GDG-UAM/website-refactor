import { PublicEventsGrid } from "#/components/pages/events/PublicEventsGrid";
import { getEvents } from "#/lib/lists";
import { isChristmas } from "#/lib/season";

export default async function EventsIndexPage() {
    const [upcoming, past] = await Promise.all([getEvents("upcoming"), getEvents("past")]);
    return <PublicEventsGrid upcoming={upcoming} past={past} christmas={isChristmas()} />;
}
