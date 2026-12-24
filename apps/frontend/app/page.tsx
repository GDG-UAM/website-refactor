import HomeHero from "#/components/pages/index/HomeHero";
import HomeEvents from "#/components/pages/index/HomeEvents";
import { getEvents } from "#/lib/lists";
import { isChristmas } from "#/lib/season";

export default async function HomePage() {
    const [upcoming, past] = await Promise.all([getEvents("upcoming"), getEvents("past")]);

    return (
        <>
            <HomeHero
                joinHref="https://gdg.community.dev/gdg-on-campus-autonomous-university-of-madrid-madrid-spain"
                aboutHref="/about"
                nextSectionId="home-events"
                christmas={isChristmas()}
            />
            <HomeEvents events={upcoming && past && [...upcoming, ...past]} />
        </>
    );
}
