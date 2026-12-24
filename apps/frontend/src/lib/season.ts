/** Whether it's Christmas in Madrid: from 1 December to 20 January, both included. The decorations come and go with it. */
export function isChristmas(now = new Date()): boolean {
    const day = now.toLocaleDateString("en-CA", { timeZone: "Europe/Madrid" }).slice(5); // "MM-DD"
    return day >= "12-01" || day <= "01-20";
}
