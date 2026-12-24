// Days on which the site is decorated, as "MM-DD" and both included. The decorations come and go on their own
const SEASONS = {
    christmas: ["12-01", "01-20"],
    cancer: ["02-04", "02-04"],
    womensDay: ["03-08", "03-08"],
    piDay: ["03-14", "03-14"],
    sanIsidro: ["05-15", "05-15"],
    pride: ["06-25", "07-05"],
    mentalHealth: ["10-10", "10-10"],
    breastCancer: ["10-19", "10-19"],
    halloween: ["10-24", "10-31"],
    genderViolence: ["11-25", "11-25"]
} as const;

export type Season = keyof typeof SEASONS;

/** What's being celebrated or remembered today in Madrid, if anything. */
export function getSeason(now = new Date()): Season | null {
    const day = now.toLocaleDateString("en-CA", { timeZone: "Europe/Madrid" }).slice(5);
    for (const [season, [from, to]] of Object.entries(SEASONS)) {
        // Christmas starts one year and ends the next one
        if (from <= to ? day >= from && day <= to : day >= from || day <= to) return season as Season;
    }
    return null;
}
