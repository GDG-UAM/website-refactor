"use client";

import React, { useState } from "react";
import { useServerInsertedHTML } from "next/navigation";
import { ServerStyleSheet, StyleSheetManager } from "styled-components";
import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";

/** Emotion cache (MUI's styles) that remembers what was added since the last time it was asked */
function createServerCache() {
    const cache = createCache({ key: "css" });
    cache.compat = true; // Don't write the styles among the content
    const insert = cache.insert;
    let added: { name: string; isGlobal: boolean }[] = [];

    cache.insert = (...args) => {
        const [selector, { name }] = args;
        if (cache.inserted[name] === undefined) added.push({ name, isGlobal: !selector });
        return insert(...args);
    };

    const takeStyles = () => {
        const styles = added.map(({ name, isGlobal }) => (
            <style key={name} data-emotion={`css${isGlobal ? "-global" : ""} ${name}`} dangerouslySetInnerHTML={{ __html: String(cache.inserted[name]) }} />
        ));
        added = [];
        return styles;
    };

    return { cache, takeStyles };
}

/**
 * Sends the styles of styled-components and MUI in the <head>. MUI's would otherwise go among the content, and be moved
 * to the <head> when its code loads: if React is hydrating at that moment it loses its place and draws the page again.
 */
export default function StyledComponentsRegistry({ children }: { children: React.ReactNode }) {
    // Only create stylesheet once with lazy initial state
    // x-ref: https://reactjs.org/docs/hooks-reference.html#lazy-initial-state
    const [styledComponentsStyleSheet] = useState(() => new ServerStyleSheet());
    const [emotion] = useState(() => (typeof window === "undefined" ? createServerCache() : null));

    useServerInsertedHTML(() => {
        const styles = styledComponentsStyleSheet.getStyleElement();
        styledComponentsStyleSheet.instance.clearTag();
        return (
            <>
                {styles}
                {emotion?.takeStyles()}
            </>
        );
    });

    if (!emotion) return <>{children}</>;

    return (
        <StyleSheetManager sheet={styledComponentsStyleSheet.instance}>
            <CacheProvider value={emotion.cache}>{children}</CacheProvider>
        </StyleSheetManager>
    );
}
