import { treaty } from "@elysiajs/eden";
import type { App } from "backend";

const getCookie = (name: string) => {
    if (typeof document === "undefined") return null;
    return document.cookie
        .split("; ")
        .find((row) => row.startsWith(`${name}=`))
        ?.split("=")[1];
};

const baseURL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3002";

// Only changes need the token, so it's asked for with the first one
let csrfRequest: Promise<unknown> | null = null;
async function getCsrfToken() {
    if (!getCookie("XSRF-TOKEN")) {
        csrfRequest ??= fetch(`${baseURL}/api/csrf`, { credentials: "include" }).finally(() => (csrfRequest = null));
        await csrfRequest;
    }
    return getCookie("XSRF-TOKEN");
}

// Client-side API instance
export const api = treaty<App>(baseURL, {
    fetch: {
        credentials: "include"
    },
    onRequest: async (path, options) => {
        if (["GET", "HEAD", "OPTIONS"].includes(options.method?.toUpperCase() || "GET")) return;

        const token = await getCsrfToken();
        if (token) {
            options.headers = {
                ...options.headers,
                "x-xsrf-token": token
            };
        }
    }
}).api;
