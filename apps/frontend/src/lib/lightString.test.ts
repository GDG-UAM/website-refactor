import { describe, expect, it } from "bun:test";
import { hangLights, push, settle, step } from "./lightString";

// Size of the hero and distance from its top to the four dots over the title, measured in the browser
const SCREENS = [
    [390, 775, 150],
    [1280, 571, 34],
    [1440, 831, 164]
];

const lowest = (points: { y: number }[]) => Math.max(...points.map((p) => p.y));

describe("String of lights", () => {
    it("comes to rest hanging, without touching the title", () => {
        for (const [width, height, dots] of SCREENS) {
            const string = hangLights(width, height);
            settle(string);
            const before = string.points.map((p) => p.y);
            for (let i = 0; i < 300; i++) step(string);
            expect(Math.max(...string.points.map((p, i) => Math.abs(p.y - before[i])))).toBeLessThan(0.5);
            expect(lowest(string.points)).toBeGreaterThan(20);
            expect(lowest(string.points)).toBeLessThan(190);
            // The dots are 70px wide, and a bulb 23px long
            for (const { on } of string.bulbs) if (Math.abs(on.x - width / 2) < 50) expect(on.y + 23).toBeLessThan(dots);
        }
    });

    it("swings a little when pushed and goes back to its place", () => {
        const string = hangLights(1440, 831);
        settle(string);
        const before = string.points.map((p) => ({ x: p.x, y: p.y }));
        const moved = () => Math.max(...string.points.map((p, i) => Math.hypot(p.x - before[i].x, p.y - before[i].y)));

        for (let x = 40; x < 300; x += 20) push(string, x, 110, 20, 0);
        let furthest = 0;
        for (let i = 0; i < 60; i++) {
            step(string);
            furthest = Math.max(furthest, moved());
        }
        expect(furthest).toBeGreaterThan(2);
        expect(furthest).toBeLessThan(40);

        settle(string);
        expect(moved()).toBeLessThan(3);
    });
});
