import { expect, it } from "bun:test";
import { getSeason } from "./season";

const at = (iso: string) => getSeason(new Date(iso));

it("is Christmas from 1 December to 20 January, by Madrid's clock", () => {
    expect(at("2026-11-30T22:59:59Z")).toBe(null);
    expect(at("2026-11-30T23:00:00Z")).toBe("christmas");
    expect(at("2026-12-31T23:30:00Z")).toBe("christmas");
    expect(at("2027-01-20T22:59:59Z")).toBe("christmas");
    expect(at("2027-01-20T23:00:00Z")).toBe(null);
    expect(at("2027-07-15T12:00:00Z")).toBe(null);
});

it("is Pride from 25 June to 5 July", () => {
    expect(at("2027-06-24T21:59:59Z")).toBe(null);
    expect(at("2027-06-24T22:00:00Z")).toBe("pride");
    expect(at("2027-07-05T21:59:59Z")).toBe("pride");
    expect(at("2027-07-05T22:00:00Z")).toBe(null);
});

it("is Halloween from 24 to 31 October", () => {
    expect(at("2027-10-23T21:59:59Z")).toBe(null);
    expect(at("2027-10-23T22:00:00Z")).toBe("halloween");
    expect(at("2027-10-31T22:59:59Z")).toBe("halloween");
    expect(at("2027-10-31T23:00:00Z")).toBe(null);
});

it("knows the days that only last one", () => {
    expect(at("2027-02-04T12:00:00Z")).toBe("cancer");
    expect(at("2027-03-07T22:59:59Z")).toBe(null);
    expect(at("2027-03-07T23:00:00Z")).toBe("womensDay");
    expect(at("2027-03-08T23:00:00Z")).toBe(null);
    expect(at("2027-03-14T12:00:00Z")).toBe("piDay");
    expect(at("2027-05-15T12:00:00Z")).toBe("sanIsidro");
    expect(at("2027-10-10T12:00:00Z")).toBe("mentalHealth");
    expect(at("2027-10-19T12:00:00Z")).toBe("breastCancer");
    expect(at("2027-11-25T12:00:00Z")).toBe("genderViolence");
});
