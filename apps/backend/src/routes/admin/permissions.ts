import { Elysia, t } from "elysia";
import db from "../../lib/db";
import { validItems, withoutNulls } from "../../lib/response";
import { permissionsPlugin } from "../../plugins/permissions";
import { canChangePermissions } from "../../lib/permissions";
import { PermissionTemplateSchema } from "../../repositories/types";

const AdminPermissionTemplateResponseSchema = t.Object({
    _id: t.String(),
    name: t.String(),
    description: t.Optional(t.String()),
    permissions: t.Array(
        t.Object({
            resource: t.String(),
            actions: t.Array(t.String()),
            effect: t.Union([t.Literal("allow"), t.Literal("deny")]),
            conditions: t.Optional(t.Record(t.String(), t.Any()))
        })
    ),
    isActive: t.Boolean(),
    createdAt: t.Union([t.Date(), t.String()]),
    updatedAt: t.Union([t.Date(), t.String()])
});

const BEYOND_OWN = { error: "Forbidden: You can't give or remove permissions you don't have" };

export const adminPermissionsRoutes = new Elysia({ prefix: "/permissions" })
    .use(permissionsPlugin)
    .get(
        "/",
        async ({ ability, set }) => {
            if (ability.cannot("read", "admin.permissions")) {
                set.status = 403;
                return { error: "Forbidden" };
            }

            const { permissionRepository } = db.getRepositories();
            const templates = await permissionRepository.findTemplates({ includeInactive: true });

            return validItems(AdminPermissionTemplateResponseSchema, templates, (t) => ({
                ...t,
                _id: t._id?.toString() as string,
                createdAt: t.createdAt || new Date(),
                updatedAt: t.updatedAt || new Date()
            }));
        },
        {
            response: {
                200: t.Array(AdminPermissionTemplateResponseSchema),
                403: t.Object({ error: t.String() })
            },
            detail: {
                tags: ["Admin - Permissions"]
            }
        }
    )
    .get(
        "/:id",
        async ({ params: { id }, ability, set }) => {
            if (ability.cannot("read", `admin.permissions.${id}`)) {
                set.status = 403;
                return { error: "Forbidden" };
            }

            const { permissionRepository } = db.getRepositories();
            const template = await permissionRepository.findTemplateById(id);

            if (!template) {
                set.status = 404;
                return { error: "Not found" };
            }

            return withoutNulls({
                ...template,
                _id: template._id?.toString() as string,
                createdAt: template.createdAt || new Date(),
                updatedAt: template.updatedAt || new Date()
            });
        },
        {
            params: t.Object({ id: t.String() }),
            response: {
                200: AdminPermissionTemplateResponseSchema,
                403: t.Object({ error: t.String() }),
                404: t.Object({ error: t.String() })
            },
            detail: {
                tags: ["Admin - Permissions"]
            }
        }
    )
    .post(
        "/",
        async ({ body, ability, set }) => {
            if (ability.cannot("create", "admin.permissions")) {
                set.status = 403;
                return { error: "Forbidden" };
            }
            if (!canChangePermissions(ability, [], body.permissions)) {
                set.status = 403;
                return BEYOND_OWN;
            }

            const { permissionRepository } = db.getRepositories();
            const template = await permissionRepository.createTemplate(body);

            return withoutNulls({
                ...template,
                _id: template._id?.toString() as string,
                createdAt: template.createdAt || new Date(),
                updatedAt: template.updatedAt || new Date()
            });
        },
        {
            body: t.Omit(PermissionTemplateSchema, ["_id", "createdAt", "updatedAt"]),
            response: {
                200: AdminPermissionTemplateResponseSchema,
                403: t.Object({ error: t.String() })
            },
            detail: {
                tags: ["Admin - Permissions"]
            }
        }
    )
    .patch(
        "/:id",
        async ({ params: { id }, body, ability, set }) => {
            if (ability.cannot("update", `admin.permissions.${id}`)) {
                set.status = 403;
                return { error: "Forbidden" };
            }

            const { permissionRepository, userRepository } = db.getRepositories();
            const current = await permissionRepository.findTemplateById(id);
            if (!current) {
                set.status = 404;
                return { error: "Not found" };
            }

            // Renaming or (de)activating affects the whole template: role templates are found by name
            const wholeTemplate =
                (body.name !== undefined && body.name !== current.name) || (body.isActive !== undefined && body.isActive !== current.isActive);
            if (
                !canChangePermissions(ability, current.permissions, body.permissions ?? current.permissions) ||
                (wholeTemplate && !canChangePermissions(ability, [], current.permissions))
            ) {
                set.status = 403;
                return BEYOND_OWN;
            }

            // We pass the user collection to automatically update users who have this template
            const template = await permissionRepository.updateTemplateById(id, body, userRepository["collection"] as any);

            if (!template) {
                set.status = 404;
                return { error: "Not found" };
            }

            return withoutNulls({
                ...template,
                _id: template._id?.toString() as string,
                createdAt: template.createdAt || new Date(),
                updatedAt: template.updatedAt || new Date()
            });
        },
        {
            params: t.Object({ id: t.String() }),
            body: t.Partial(t.Omit(PermissionTemplateSchema, ["_id", "createdAt", "updatedAt"])),
            response: {
                200: AdminPermissionTemplateResponseSchema,
                403: t.Object({ error: t.String() }),
                404: t.Object({ error: t.String() })
            },
            detail: {
                tags: ["Admin - Permissions"]
            }
        }
    )
    .delete(
        "/:id",
        async ({ params: { id }, ability, set }) => {
            if (ability.cannot("delete", `admin.permissions.${id}`)) {
                set.status = 403;
                return { error: "Forbidden" };
            }

            const { permissionRepository, userRepository } = db.getRepositories();
            const current = await permissionRepository.findTemplateById(id);
            if (!current) {
                set.status = 404;
                return { error: "Not found" };
            }
            if (["role:team", "role:organizer"].includes(current.name)) {
                set.status = 403;
                return { error: "Forbidden: Role templates can't be deleted" };
            }
            if (!canChangePermissions(ability, current.permissions, [])) {
                set.status = 403;
                return BEYOND_OWN;
            }

            const success = await permissionRepository.deleteTemplateById(id, userRepository["collection"] as any);

            if (!success) {
                set.status = 404;
                return { error: "Not found" };
            }

            return { success: true };
        },
        {
            params: t.Object({ id: t.String() }),
            response: {
                200: t.Object({ success: t.Boolean() }),
                403: t.Object({ error: t.String() }),
                404: t.Object({ error: t.String() })
            },
            detail: {
                tags: ["Admin - Permissions"]
            }
        }
    );
