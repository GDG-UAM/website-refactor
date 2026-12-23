import { baseLocale, cookieName, isLocale, overwriteGetLocale, type Locale } from "#/paraglide/runtime";

/**
 * Language of the page, for every translated message. Import this file before using messages (the layout and the Navbar do).
 *
 * - On the server, the cookie of the request being rendered. Paraglide's default keeps it in a variable that all requests
 *   share, so two visitors at the same time could get each other's language.
 * - In the browser, the language the server rendered. Reading the cookie instead made the page reload (and the home
 *   animation start again) whenever both were different: cookies blocked, ?lang=, language changed in another tab…
 */
let getPageLocale: () => string | undefined;

if (typeof window === "undefined") {
    // ponytail: Next internals, because cookies() is async and doesn't work in client components. If an update moves this file the
    // build fails; the alternative is passing the locale to every message
    type Storage = typeof import("next/dist/server/app-render/work-unit-async-storage.external");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { workUnitAsyncStorage }: Storage = require("next/dist/server/app-render/work-unit-async-storage.external");
    getPageLocale = () => {
        const store = workUnitAsyncStorage.getStore();
        return store?.type === "request" ? store.cookies.get(cookieName)?.value : undefined;
    };
} else {
    const locale = document.documentElement.lang;
    getPageLocale = () => locale;
}

overwriteGetLocale(() => {
    const locale = getPageLocale();
    return isLocale(locale) ? locale : baseLocale;
});

/** Saves the language and loads the page again in it. */
export function changeLocale(locale: Locale) {
    document.cookie = `${cookieName}=${locale}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=lax`;
    const url = new URL(window.location.href);
    url.searchParams.delete("lang");
    // Cookies blocked: the middleware also takes the language from the address
    if (!document.cookie.includes(`${cookieName}=${locale}`)) url.searchParams.set("lang", locale);
    if (url.href === window.location.href) window.location.reload();
    else window.location.replace(url);
}
