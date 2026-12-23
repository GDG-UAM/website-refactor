"use client";

import React from "react";
import { renderMarkdown } from "#/lib/markdown";
import MarkdownContent from "./MarkdownContent";

type RenderMarkdownProps = Omit<React.ComponentProps<typeof MarkdownContent>, "html"> & {
    markdown?: string;
    html?: string;
};

/** Markdown rendered in the browser, for previews while editing. Pages use renderMarkdown + MarkdownContent on the server. */
export default function RenderMarkdown({ markdown, html, className, style, lang }: RenderMarkdownProps) {
    const [resolvedHtml, setResolvedHtml] = React.useState(html ?? "");

    React.useEffect(() => {
        let cancelled = false;
        (async () => {
            const result = html ?? (await renderMarkdown(markdown ?? "").catch(() => ({ html: "" }))).html;
            if (!cancelled) setResolvedHtml(result);
        })();
        return () => {
            cancelled = true;
        };
    }, [markdown, html]);

    return React.useMemo(() => <MarkdownContent html={resolvedHtml} className={className} style={style} lang={lang} />, [resolvedHtml, className, style, lang]);
}
