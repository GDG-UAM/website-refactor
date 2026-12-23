import { expect, test } from "bun:test";
import { isOptimizable } from "./imageHosts";

test("only local images and known hosts go through our optimizer", () => {
    for (const src of ["/logo/196x196.webp", "https://i.imgur.com/a.png", "https://lh3.googleusercontent.com/a/b=s96-c", "https://slides.gdguam.es/x.png"]) {
        expect([src, isOptimizable(src)]).toEqual([src, true]);
    }
    for (const src of [
        "//evil.com/a.png",
        "http://i.imgur.com/a.png",
        "https://evil.com/i.imgur.com",
        "https://i.imgur.com.evil.com/a",
        "https://evilgdguam.es/a",
        "x"
    ]) {
        expect([src, isOptimizable(src)]).toEqual([src, false]);
    }
});
