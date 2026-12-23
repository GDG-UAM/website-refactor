import { Elysia, t } from "elysia";
import { sendContactEmail, ContactPayload } from "../lib/mail/resend";
import { rateLimited } from "../lib/rateLimit";

export const contactRoutes = new Elysia({ prefix: "/contact" }).post(
    "/",
    async ({ body, request, set }) => {
        if (await rateLimited(request.headers, "contact", 10, 3600)) {
            set.status = 429;
            return { error: "Too many messages, try again later" };
        }

        try {
            const { type, name, email, message, orgName, website } = body;

            const payload = {
                type: type === "sponsor" ? "sponsor" : "personal",
                name,
                email,
                message,
                orgName,
                website
            } as ContactPayload;

            await sendContactEmail(payload);
            set.status = 200;
            return { ok: true };
        } catch (err) {
            console.error("Error in contact route:", err);
            set.status = 400;
            return { error: "Error processing contact request" };
        }
    },
    {
        body: t.Object({
            type: t.Union([t.Literal("sponsor"), t.Literal("personal")]),
            name: t.String({ minLength: 1, maxLength: 200 }),
            email: t.String({ format: "email", maxLength: 320 }),
            message: t.String({ minLength: 1, maxLength: 10000 }),
            orgName: t.Optional(t.String({ maxLength: 200 })),
            website: t.Optional(t.String({ maxLength: 500 }))
        }),
        response: {
            200: t.Object({ ok: t.Boolean() }),
            400: t.Object({ error: t.String() }),
            429: t.Object({ error: t.String() })
        },
        detail: {
            tags: ["Contact"]
        }
    }
);
