"use client";

import { api } from "#/lib/eden";
import { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { ArticleCard } from "./ArticleCard";
import { GridViewButton, ListViewButton, SearchButton } from "#/components/Buttons";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import LoadError from "#/components/LoadError";
import type { Article, ArticleType } from "#/lib/lists";
import { PageWrapper, HeaderGrid, Title, Controls, Grid, ListContainer } from "./PublicArticleGrid.styles";
import { m } from "#/paraglide/messages";
import PageReveal from "#/components/PageReveal";

export default function PublicArticleGrid({ type, articles: allArticles }: { type: ArticleType; articles: Article[] | null }) {
    const fetchOnType = true;

    const [searchResults, setSearchResults] = useState<Article[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [searchFailed, setSearchFailed] = useState(false);
    const searchCache = useRef<Record<string, Article[]>>({});

    const [view, setView] = useState<"grid" | "list">("grid");
    const [query, setQuery] = useState<string>("");
    const debounceRef = useRef<number | null>(null);

    const searchButtonId = `article-search-btn-${type}`;

    const loadArticles = useCallback(
        async (q?: string) => {
            setSearchFailed(false);
            const trimmedQuery = q?.trim();
            if (!trimmedQuery) {
                setSearchResults([]);
                return;
            }

            const cacheKey = `${type}:${trimmedQuery}`;
            if (searchCache.current[cacheKey]) {
                setSearchResults(searchCache.current[cacheKey]);
                return;
            }

            setIsSearching(true);
            try {
                const { data, error } = await api.articles.get({
                    query: {
                        type,
                        q: trimmedQuery
                    }
                });

                if (error) throw error;
                if (data && "items" in data) {
                    const items = data.items;
                    searchCache.current[cacheKey] = items;
                    setSearchResults(items);
                }
            } catch (err) {
                console.error("Failed to load articles:", err);
                setSearchFailed(true);
            } finally {
                setIsSearching(false);
            }
        },
        [type]
    );

    // While a search is on its way, what was there before stays
    const articles = query.trim() && (searchResults.length > 0 || !isSearching) ? searchResults : (allArticles ?? []);
    const failed = query.trim() ? searchFailed : !allArticles;

    useEffect(() => {
        try {
            const otherType = type === "blog" ? "newsletter" : "blog";
            const currentView = localStorage.getItem(`view.${type}`);
            const otherView = localStorage.getItem(`view.${otherType}`);
            if (currentView === "grid" || currentView === "list") setView(currentView);
            else if (otherView === "grid" || otherView === "list") setView(otherView);
            else setView("grid");
        } catch {
            setView("grid");
        }
    }, [type]);

    const saveView = (v: "grid" | "list") => {
        try {
            localStorage.setItem(`view.${type}`, v);
        } catch {}
        setView(v);
    };

    // debounced search when fetchOnType is enabled
    useEffect(() => {
        if (!fetchOnType) return;
        if (debounceRef.current) window.clearTimeout(debounceRef.current);
        debounceRef.current = window.setTimeout(() => {
            loadArticles(query || undefined);
        }, 500);
        return () => {
            if (debounceRef.current) window.clearTimeout(debounceRef.current);
        };
    }, [query, fetchOnType, loadArticles]);

    const sorted = useMemo(() => {
        // Newest first if dates exist
        return [...articles].sort((a, b) => {
            const da = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
            const db = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
            return db - da;
        });
    }, [articles]);

    const List = view === "grid" ? Grid : ListContainer;

    return (
        <PageWrapper data-view={view}>
            <HeaderGrid>
                <Title>{m[`${type}.title`]()}</Title>

                <div style={{ width: "100%", maxWidth: 400, margin: "0 auto" }}>
                    <TextField
                        fullWidth
                        placeholder={m[`${type}.searchArticles`]()}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                // prevent default form submission
                                e.preventDefault();
                                // if fetchOnType is disabled, simulate a click on the search button
                                try {
                                    const btn = typeof document !== "undefined" ? document.getElementById(searchButtonId) : null;
                                    if (btn && !fetchOnType) {
                                        // trigger native click to allow the SearchButton to run its own animation/logic
                                        btn.click();
                                    } else if (!fetchOnType) {
                                        // fallback: call loadArticles directly
                                        loadArticles(query || undefined);
                                    }
                                } catch {
                                    if (!fetchOnType) loadArticles(query || undefined);
                                }
                            }
                        }}
                        size="small"
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <SearchButton
                                        id={searchButtonId}
                                        onClick={() => loadArticles(query || undefined)}
                                        iconSize={16}
                                        style={{ marginRight: -10 }}
                                        showSpinner
                                        isLoading={isSearching}
                                    />
                                </InputAdornment>
                            )
                        }}
                    />
                </div>

                <Controls>
                    <GridViewButton onClick={() => saveView("grid")} disabled={view === "grid"} iconSize={20} />
                    <ListViewButton onClick={() => saveView("list")} disabled={view === "list"} iconSize={20} />
                </Controls>
            </HeaderGrid>

            {failed && <LoadError onRetry={query.trim() ? () => loadArticles(query) : undefined} />}

            {!isSearching && !failed && sorted.length === 0 && <p>{m[`${type}.noArticlesToShow`]()}</p>}

            {!failed && (
                <PageReveal key={view}>
                    <List>
                        {sorted.map((article) => (
                            <ArticleCard key={article.slug} article={article} type={type} />
                        ))}
                    </List>
                </PageReveal>
            )}
        </PageWrapper>
    );
}
