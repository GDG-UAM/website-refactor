import { Resend } from "resend";

export type ContactPayload = {
    type: "personal" | "sponsor";
    name: string;
    email: string;
    message: string;
    orgName?: string;
    website?: string;
};

const resend = new Resend(process.env.RESEND_KEY || "");

// The values go into an HTML template (and maybe its subject), so nothing in them may be read as markup
const singleLine = (value = "") => value.replace(/[<>"\r\n]/g, " ").trim();

export async function sendContactEmail(payload: ContactPayload) {
    const { error } = await resend.emails.send({
        template: {
            id: `web-contact-${payload.type}`,
            variables: {
                email_type: payload.type.charAt(0).toUpperCase() + payload.type.slice(1),
                sender_name: singleLine(payload.name),
                sender_email: singleLine(payload.email),
                content: Bun.escapeHTML(payload.message).replaceAll("\n", "<br>"),
                org_name: singleLine(payload.orgName),
                website: singleLine(payload.website)
            }
        },
        to: "gdguam@gmail.com",
        replyTo: payload.email
    });
    if (error) throw new Error(`Resend: ${error.message}`);
}
