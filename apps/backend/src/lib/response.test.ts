import { expect, spyOn, test } from "bun:test";
import { t } from "elysia";
import { ObjectId } from "mongodb";
import { validItems, withoutNulls } from "./response";

test("nulls are left out at any depth, everything else stays", () => {
    const _id = new ObjectId();
    const date = new Date();
    expect(withoutNulls({ _id, date, a: null, b: { c: null, d: 0, e: "" }, f: [{ g: null, h: false }] })).toEqual({
        _id,
        date,
        b: { d: 0, e: "" },
        f: [{ h: false }]
    } as never);
});

test("one bad item doesn't take the list down", () => {
    const log = spyOn(console, "error").mockImplementation(() => {});
    const Schema = t.Object({ _id: t.String(), title: t.String(), date: t.Date(), cover: t.Optional(t.String()) }, { additionalProperties: false }); // What Elysia does to the schemas of its routes
    const date = new Date();
    const documents = [
        { _id: "good", title: { es: "a" }, date, cover: "x", internal: true },
        { _id: "null cover", title: { es: "b" }, date, cover: null },
        { _id: "mapping fails", title: null, date },
        { _id: "wrong type", title: { es: "c" }, date: "someday" }
    ];
    const items = validItems(Schema, documents, (d) => ({ ...d, title: d.title!.es }));
    expect(items).toEqual([
        { _id: "good", title: "a", date, cover: "x" },
        { _id: "null cover", title: "b", date }
    ]);
    expect(log).toHaveBeenCalledTimes(2);
    log.mockRestore();
});
