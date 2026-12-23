import { expect, test } from "bun:test";
import { isInternalAddress, safeFetch } from "./safeFetch";

test("internal addresses are recognised", () => {
    for (const ip of [
        "127.0.0.1",
        "10.0.0.5",
        "172.18.0.2",
        "192.168.1.1",
        "169.254.169.254",
        "0.0.0.0",
        "::1",
        "::",
        "fd00::1",
        "fe80::1",
        "::ffff:127.0.0.1",
        "::ffff:7f00:1"
    ]) {
        expect([ip, isInternalAddress(ip)]).toEqual([ip, true]);
    }
    for (const ip of ["8.8.8.8", "172.32.0.1", "2a00:1450:4003:80f::200e"]) expect([ip, isInternalAddress(ip)]).toEqual([ip, false]);
});

test("safeFetch refuses our own network and other protocols", async () => {
    for (const url of ["http://localhost:3002/api/health", "http://127.1/", "http://2130706433/", "http://[::1]/", "file:///etc/passwd"]) {
        await expect(safeFetch(url)).rejects.toThrow(/Blocked/);
    }
});
