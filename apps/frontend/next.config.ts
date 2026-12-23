import type { NextConfig } from "next";
import path from "path";
import { paraglide } from "@inlang/paraglide-next/plugin";
import { withSentryConfig } from "@sentry/nextjs";
import { IMAGE_HOSTS } from "./src/lib/imageHosts";

const nextConfig: NextConfig = {
    output: "standalone",
    poweredByHeader: false,
    compiler: {
        styledComponents: true
    },
    images: {
        // Our server downloads and decodes these, so only hosts we use (see RemoteImage for the rest)
        remotePatterns: IMAGE_HOSTS.map((hostname) => ({ protocol: "https" as const, hostname }))
    },
    headers: async () => [
        {
            source: "/:path*",
            headers: [
                { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
                { key: "X-Frame-Options", value: "SAMEORIGIN" },
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
                { key: "Strict-Transport-Security", value: "max-age=31536000" }
            ]
        }
    ],
    outputFileTracingRoot: path.join(__dirname, "../../")
};

const config = paraglide({
    paraglide: {
        project: "./project.inlang",
        outdir: "./src/paraglide"
    },
    ...nextConfig
});

export default withSentryConfig(config, {
    // For all available options, see:
    // https://www.npmjs.com/package/@sentry/webpack-plugin#options

    org: "gdg-uam",

    project: "gdguam_refactor_frontend",

    // Only print logs for uploading source maps in CI
    silent: !process.env.CI,

    // For all available options, see:
    // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

    // Upload a larger set of source maps for prettier stack traces (increases build time)
    widenClientFileUpload: true,

    // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
    // This can increase your server load as well as your hosting bill.
    // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
    // side errors will fail.
    tunnelRoute: "/monitoring",

    webpack: {
        // Enables automatic instrumentation of Vercel Cron Monitors. (Does not yet work with App Router route handlers.)
        // See the following for more information:
        // https://docs.sentry.io/product/crons/
        // https://vercel.com/docs/cron-jobs
        automaticVercelMonitors: false,

        // Tree-shaking options for reducing bundle size
        treeshake: {
            // Automatically tree-shake Sentry logger statements to reduce bundle size
            removeDebugLogging: true
        }
    }
});
