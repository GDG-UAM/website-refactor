"use client";

import { useLinkStatus } from "next/link";
import { createPortal } from "react-dom";
import styled from "styled-components";

const Bar = styled.div`
    position: fixed;
    inset: 0 0 auto;
    height: 3px;
    z-index: 2000;
    background: var(--google-blue);
    transform-origin: left;
    /* Waits a little, so that it doesn't flash when the page is ready right away */
    animation: linkPending 8s cubic-bezier(0.1, 0.7, 0.2, 1) 150ms both;

    @keyframes linkPending {
        from {
            transform: scaleX(0);
        }
        to {
            transform: scaleX(0.9);
        }
    }
`;

/**
 * Goes inside a <Link>: shows a bar at the top of the window while the next page loads.
 *
 * Used instead of loading.tsx, which puts the page inside a Suspense boundary. If anything above it (theme, session,
 * settings…) updated before the page's code had arrived, React removed the page the server had sent, showed the spinner and
 * started again. On the home page that was the animation playing twice.
 */
export function LinkPending() {
    return useLinkStatus().pending ? createPortal(<Bar aria-hidden />, document.body) : null;
}
