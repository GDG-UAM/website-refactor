import { expect, it } from "bun:test";
import { isChristmas } from "./season";

it("is Christmas from 1 December to 20 January, by Madrid's clock", () => {
    const at = (iso: string) => isChristmas(new Date(iso));
    expect(at("2026-11-30T22:59:59Z")).toBe(false);
    expect(at("2026-11-30T23:00:00Z")).toBe(true);
    expect(at("2026-12-31T23:30:00Z")).toBe(true);
    expect(at("2027-01-20T22:59:59Z")).toBe(true);
    expect(at("2027-01-20T23:00:00Z")).toBe(false);
    expect(at("2027-07-15T12:00:00Z")).toBe(false);
});
