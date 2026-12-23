import { AbilityBuilder, applyBasePermissions, hasGlobalAdminRole, applyGlobalAdminPermissions, applyUserPermissions } from "@gdg-uam/permissions";
import type { AppAbility, Actions, PermissionUser } from "@gdg-uam/permissions";
import type { SerializablePermission } from "../repositories/types";
import { checkPermission as checkPermissionUtil } from "@gdg-uam/permissions";

/**
 * Define abilities for a user
 * Combines role-based and fine-grained permissions (from session)
 */
export const defineAbilitiesFor = async (
    user: { id: string; role?: string },
    context: Record<string, unknown> = {},
    sessionPermissions: SerializablePermission[] = []
): Promise<AppAbility> => {
    const builder = new AbilityBuilder();

    // Anonymous users have no permissions
    if (!user || !user.id) {
        return builder.build();
    }

    // Build permission user object
    const permUser: PermissionUser = {
        id: user.id,
        role: user.role,
        permissions: sessionPermissions.map((p) => ({
            resource: p.resource,
            actions: p.actions,
            effect: p.effect,
            conditions: p.conditions
        }))
    };

    // 1. Base permissions (every authenticated user)
    applyBasePermissions(builder, user.id);

    // 2. Global role-based permissions
    if (hasGlobalAdminRole(permUser)) {
        applyGlobalAdminPermissions(builder);
        return builder.build();
    }

    // 3. Fine-grained permissions from session
    applyUserPermissions(builder, permUser, context);

    return builder.build();
};

/**
 * Field-level update check for PATCH handlers. Returns the error to answer with, or null if every field is allowed.
 * An empty body is refused as well: with no fields to check, anyone (even signed out) would get the full document back.
 */
export const fieldUpdateError = (ability: AppAbility, resource: string, body: object): string | null => {
    const fields = Object.keys(body);
    if (fields.length === 0) return "Forbidden: No fields to update";

    const denied = fields.find((field) => ability.cannot("update", resource, { field }));
    return denied === undefined ? null : `Forbidden: Cannot update field ${denied}`;
};

/**
 * Whether a permission list may be changed from `before` to `after`. Every rule added or removed must be over something
 * the acting user fully manages; otherwise "can edit users" or "can edit templates" would be the same as being admin.
 */
export const canChangePermissions = (ability: AppAbility, before: SerializablePermission[], after: SerializablePermission[]): boolean => {
    const key = (p: SerializablePermission) => JSON.stringify([p.resource, p.effect, [...p.actions].sort(), p.conditions ?? {}]);
    const beforeKeys = new Set(before.map(key));
    const afterKeys = new Set(after.map(key));
    const changed = [...before.filter((p) => !afterKeys.has(key(p))), ...after.filter((p) => !beforeKeys.has(key(p)))];

    // Each action on its own, so that being denied just one of them also counts
    const actions = ["manage", "create", "read", "update", "delete"] as const;
    return changed.every(({ resource }) => {
        const subject = resource === "all" ? "*" : resource;
        // Rules also cover everything below their resource, so that has to be allowed too
        return [subject, `${subject}.*`].every((s) => actions.every((action) => ability.can(action, s)));
    });
};

/**
 * Helper function to check permission and throw error if denied
 */
export const checkPermission = (ability: AppAbility, action: Actions, subject: string, data?: Record<string, unknown>): void => {
    checkPermissionUtil(ability, action, subject, data);
};
