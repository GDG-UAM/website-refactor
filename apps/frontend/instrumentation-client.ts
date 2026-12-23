// This file configures the initialization of Sentry on the client.
// The added config here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

Sentry.init({
    dsn: "https://722060486494bb82120333cd8986f8da@o4510634752540672.ingest.de.sentry.io/4510693562056784",

    // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
    tracesSampleRate: 1,
    // Enable logs to be sent to Sentry
    enableLogs: true,

    // Define how likely Replay events are sampled.
    // This sets the sample rate to be 10%. You may want this to be 100% while
    // in development and sample at a lower rate in production
    replaysSessionSampleRate: 0.1,

    // Define how likely Replay events are sampled when an error occurs.
    replaysOnErrorSampleRate: 1.0,

    // Enable sending user PII (Personally Identifiable Information)
    // https://docs.sentry.io/platforms/javascript/guides/nextjs/configuration/options/#sendDefaultPii
    sendDefaultPii: true
});

// The session recorder is as big as the rest of Sentry, so it's downloaded once the page has loaded
const addReplay = () => import("#/lib/sentryReplay").then(({ replayIntegration }) => Sentry.addIntegration(replayIntegration())).catch(() => {});
if (document.readyState === "complete") addReplay();
else window.addEventListener("load", addReplay, { once: true });

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
