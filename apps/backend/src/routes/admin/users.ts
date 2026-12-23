import { Elysia, t } from "elysia";
import db from "../../lib/db";
import { validItems, withoutNulls } from "../../lib/response";
import { permissionsPlugin } from "../../plugins/permissions";
import { canChangePermissions, fieldUpdateError } from "../../lib/permissions";
import { PermissionTemplateSchema } from "../../repositories/types";

const AdminUserSchema = t.Object({
    _id: t.String(),
    name: t.String(),
    email: t.String(),
    image: t.Optional(t.Nullable(t.String())),
    role: t.String(),
    displayName: t.Optional(t.Nullable(t.String())),
    templatesUsed: t.Optional(t.Array(t.String())),
    individualPermissions: t.Optional(
        t.Array(
            t.Object({
                resource: t.String(),
                actions: t.Array(t.String()),
                effect: t.Union([t.Literal("allow"), t.Literal("deny")]),
                conditions: t.Optional(t.Record(t.String(), t.Any()))
            })
        )
    ),
    createdAt: t.Optional(t.Union([t.Date(), t.String()])),
    updatedAt: t.Optional(t.Union([t.Date(), t.String()]))
});

// Only access can be edited here: a different email would let someone else sign in as that user
const UserAccessSchema = t.Partial(
    t.Object({
        role: t.Union([t.Literal("user"), t.Literal("team"), t.Literal("organizer"), t.Literal("admin")]),
        templatesUsed: t.Array(t.String()),
        individualPermissions: PermissionTemplateSchema.properties.permissions
    })
);

export const adminUsersRoutes = new Elysia({ prefix: "/users" })
    .use(permissionsPlugin)
    .get(
        "/",
        async ({ query: { page, pageSize, search, roles }, ability, set }) => {
            if (ability.cannot("read", "admin.users") && ability.cannot("read", "admin.events")) {
                set.status = 403;
                return { error: "Forbidden" };
            }

            const { userRepository } = db.getRepositories();

            const data = await userRepository.list({
                page,
                pageSize,
                search,
                roles
            });

            return {
                ...data,
                items: validItems(AdminUserSchema, data.items, (item) => ({
                    ...item,
                    _id: item._id.toString(),
                    image: item.image ?? undefined,
                    role: item.role ?? "user",
                    displayName: item.displayName ?? undefined
                }))
            };
        },
        {
            query: t.Object({
                page: t.Optional(t.Number({ default: 1, minimum: 1 })),
                pageSize: t.Optional(t.Number({ default: 50, minimum: 1, maximum: 100 })),
                search: t.Optional(t.String()),
                roles: t.Optional(t.Array(t.Union([t.Literal("user"), t.Literal("team"), t.Literal("organizer")])))
            }),
            response: {
                200: t.Object({
                    items: t.Array(AdminUserSchema),
                    total: t.Number(),
                    page: t.Number(),
                    pageSize: t.Number()
                }),
                403: t.Object({ error: t.String() })
            },
            detail: {
                tags: ["Admin - Users"]
            }
        }
    )
    .get(
        "/:id",
        async ({ params: { id }, ability, set }) => {
            if (ability.cannot("read", `admin.users.${id}`)) {
                set.status = 403;
                return { error: "Forbidden" };
            }

            const { userRepository } = db.getRepositories();
            const user = await userRepository.findById(id);

            if (!user) {
                set.status = 404;
                return { error: "Not found" };
            }

            return withoutNulls({
                ...user,
                _id: user._id.toString(),
                image: user.image ?? undefined,
                role: user.role ?? "user",
                displayName: user.displayName ?? undefined,
                templatesUsed: user.templatesUsed || [],
                individualPermissions: user.individualPermissions || []
            });
        },
        {
            params: t.Object({ id: t.String() }),
            response: {
                200: AdminUserSchema,
                403: t.Object({ error: t.String() }),
                404: t.Object({ error: t.String() })
            },
            detail: {
                tags: ["Admin - Users"]
            }
        }
    )
    .patch(
        "/:id",
        async ({ params: { id }, body, ability, user, set }) => {
            const denied = fieldUpdateError(ability, `admin.users.${id}`, body);
            if (denied) {
                set.status = 403;
                return { error: denied };
            }

            const { userRepository, permissionRepository } = db.getRepositories();
            const target = await userRepository.findById(id);
            if (!target) {
                set.status = 404;
                return { error: "Not found" };
            }

            // Nobody can hand out (or take away) more than they have themselves
            const oldTemplates = target.templatesUsed ?? [];
            const newTemplates = body.templatesUsed ?? oldTemplates;
            const changedRoles = body.role && body.role !== target.role ? [body.role, target.role] : [];
            const changedTemplates = (await permissionRepository.findTemplates({ includeInactive: true })).filter(
                ({ _id, name }) =>
                    oldTemplates.includes(_id!.toString()) !== newTemplates.includes(_id!.toString()) || changedRoles.some((role) => name === `role:${role}`)
            );
            const oldPermissions = target.individualPermissions ?? [];
            if (
                (user?.role !== "admin" && (target.role === "admin" || body.role === "admin")) ||
                !canChangePermissions(ability, oldPermissions, body.individualPermissions ?? oldPermissions) ||
                !canChangePermissions(
                    ability,
                    [],
                    changedTemplates.flatMap((template) => template.permissions)
                )
            ) {
                set.status = 403;
                return { error: "Forbidden: You can't give or remove permissions you don't have" };
            }

            const updated = await userRepository.update(id, body);

            if (!updated) {
                set.status = 404;
                return { error: "Not found" };
            }

            return withoutNulls({
                ...updated,
                _id: updated._id.toString(),
                image: updated.image ?? undefined,
                role: updated.role ?? "user",
                displayName: updated.displayName ?? undefined,
                templatesUsed: updated.templatesUsed || [],
                individualPermissions: updated.individualPermissions || []
            });
        },
        {
            params: t.Object({ id: t.String() }),
            body: UserAccessSchema,
            response: {
                200: AdminUserSchema,
                403: t.Object({ error: t.String() }),
                404: t.Object({ error: t.String() })
            },
            detail: {
                tags: ["Admin - Users"]
            }
        }
    );
