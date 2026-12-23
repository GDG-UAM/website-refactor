import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { connection } from "next/server";
import "#/lib/locale";
import { getLocale } from "#/paraglide/runtime";
import { ButtonProvider } from "#/components/Buttons";
import { ToastProvider } from "#/components/Toast";
import { AITranslationProvider } from "#/components/ai/translation/AITranslationProvider";
import StyledComponentsRegistry from "#/lib/registry";
import * as m from "#/paraglide/messages";
import Footer from "#/components/pages/layout/Footer";
import Navbar from "#/components/pages/layout/Navbar";
import { SessionProvider } from "#/providers/SessionProvider";
import { PermissionProvider } from "#/providers/PermissionsProvider";
import { SettingsProvider } from "#/providers/SettingsProvider";
import { CustomThemeProvider } from "#/providers/ThemeProvider";
import { ArticlesProvider } from "#/providers/ArticlesProvider";
import { EventsProvider } from "#/providers/EventsProvider";
import { getServerSession } from "#/lib/auth-server";
import { AccessibilityAttributes } from "#/components/AccessibilityAttributes";
import { accessibilityScript } from "#/lib/accessibilityScript";
import { ImpersonationPill } from "#/components/ImpersonationPill";

// Self-hosted (latin subset) so builds never depend on Google Fonts (see vercel/next.js#99114)
const openSans = localFont({ src: "../src/fonts/open-sans-400-600.woff2", weight: "400 600" });
const poppins = localFont({
    src: [
        { path: "../src/fonts/poppins-600.woff2", weight: "600" },
        { path: "../src/fonts/poppins-700.woff2", weight: "700" }
    ]
});
const roboto = localFont({ src: "../src/fonts/roboto-400-500.woff2", weight: "400 500" });
const lexend = localFont({ src: "../src/fonts/lexend-400-500.woff2", weight: "400 500" });

export async function generateMetadata(): Promise<Metadata> {
    return {
        title: m["metadata.title"](),
        description: m["metadata.description"]()
    };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
    // Every page depends on who asks for it (language and session), so none can be generated at build time
    await connection();

    // Fetch session server-side for faster initial load
    const { data: session } = await getServerSession();
    const locale = getLocale();

    return (
        <html lang={locale} className={`${openSans.className} ${poppins.className} ${roboto.className} ${lexend.className}`} suppressHydrationWarning>
            <body>
                <script dangerouslySetInnerHTML={{ __html: accessibilityScript }} />
                <StyledComponentsRegistry>
                    <SessionProvider initialSession={session}>
                        <PermissionProvider>
                            <ArticlesProvider>
                                <EventsProvider>
                                    <SettingsProvider>
                                        <ButtonProvider>
                                            <ToastProvider>
                                                <AccessibilityAttributes />
                                                <CustomThemeProvider>
                                                    <AITranslationProvider sourceLang={locale}>
                                                        <Navbar />
                                                        <main>{children}</main>
                                                        <Footer />
                                                        <ImpersonationPill />
                                                    </AITranslationProvider>
                                                </CustomThemeProvider>
                                            </ToastProvider>
                                        </ButtonProvider>
                                    </SettingsProvider>
                                </EventsProvider>
                            </ArticlesProvider>
                        </PermissionProvider>
                    </SessionProvider>
                </StyledComponentsRegistry>
            </body>
        </html>
    );
}
