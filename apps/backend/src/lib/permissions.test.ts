import { expect, test } from "bun:test";
import type { SerializablePermission } from "../repositories/types";
import { canChangePermissions, defineAbilitiesFor, fieldUpdateError } from "./permissions";

const allow = (resource: string, actions: SerializablePermission["actions"] = ["manage"], conditions?: Record<string, unknown>): SerializablePermission => ({
    resource,
    actions,
    effect: "allow",
    conditions
});
const deny = (resource: string, actions: SerializablePermission["actions"] = ["manage"]): SerializablePermission => ({ resource, actions, effect: "deny" });
const abilityWith = (...permissions: SerializablePermission[]) => defineAbilitiesFor({ id: "u1", role: "team" }, {}, permissions);

test("PATCH needs permission for every field, and at least one field", async () => {
    const anonymous = await defineAbilitiesFor({ id: "" });
    expect(fieldUpdateError(anonymous, "admin.links.1", {})).not.toBeNull();
    expect(fieldUpdateError(anonymous, "admin.links.1", { title: "x" })).not.toBeNull();

    const titles = await abilityWith(allow("admin.links", ["update"], { fields: { $in: ["title"] } }));
    expect(fieldUpdateError(titles, "admin.links.1", { title: "x" })).toBeNull();
    expect(fieldUpdateError(titles, "admin.links.1", { title: "x", slug: "y" })).toContain("slug");
});

test("permissions can only be given or removed by someone who has them", async () => {
    const all = await abilityWith(allow("*"));
    expect(canChangePermissions(all, [], [allow("*"), allow("admin.users")])).toBe(true);

    const users = await abilityWith(allow("admin.users"));
    expect(canChangePermissions(users, [], [allow("*")])).toBe(false);
    expect(canChangePermissions(users, [], [allow("all")])).toBe(false);
    expect(canChangePermissions(users, [], [allow("admin.permissions")])).toBe(false);
    expect(canChangePermissions(users, [allow("admin.links")], [])).toBe(false);
    expect(canChangePermissions(users, [], [allow("admin.users.123", ["read"])])).toBe(true);
    // Rules that stay the same don't matter
    expect(canChangePermissions(users, [allow("*")], [allow("*")])).toBe(true);

    // One level isn't every level below it
    const oneLevel = await abilityWith(allow("admin.{id}"));
    expect(canChangePermissions(oneLevel, [], [allow("admin.*")])).toBe(false);
    expect(canChangePermissions(oneLevel, [], [allow("admin.users")])).toBe(false);

    // Removing your own restriction
    const restricted = await abilityWith(allow("*"), deny("admin.articles", ["delete"]));
    expect(canChangePermissions(restricted, [deny("admin.articles", ["delete"])], [])).toBe(false);
});
