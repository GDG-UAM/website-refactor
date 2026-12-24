"use client";

import { useState, useMemo } from "react";
import { EventCard } from "./EventCard";
import { CopyButton, PlainButton, RightArrowButton } from "#/components/Buttons";
import Modal from "#/components/Modal";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import { useSearchParams } from "next/navigation";
import { PageWrapper, Header, Title, Filters, EventsGrid, EmptyState } from "./PublicEventsGrid.styles";
import { getLocale } from "#/paraglide/runtime";
import LoadError from "#/components/LoadError";
import type { EventItem } from "#/lib/lists";
import { m } from "#/paraglide/messages";
import PageReveal from "#/components/PageReveal";

type DateStatus = "upcoming" | "past";

const isUpcoming = (iso: string): boolean => {
    const t = Date.parse(iso);
    if (Number.isNaN(t)) return false;
    return t > Date.now();
};

export function PublicEventsGrid({ upcoming, past, christmas }: Record<DateStatus, EventItem[] | null> & { christmas: boolean }) {
    const locale = getLocale();
    const searchParams = useSearchParams();
    const [dateStatus, setDateStatus] = useState<DateStatus>(searchParams?.get("status") === "past" ? "past" : "upcoming");
    const [shareModal, setShareModal] = useState<{ isOpen: boolean; event: EventItem | null }>({
        isOpen: false,
        event: null
    });

    const events = dateStatus === "upcoming" ? upcoming : past;

    // Only the address changes: going through the router would ask the server for the page again
    const showStatus = (status: DateStatus) => {
        setDateStatus(status);
        window.history.replaceState(null, "", `?status=${status}`);
    };

    const filteredEvents = useMemo(() => {
        return (events ?? []).filter((e) => (dateStatus === "upcoming" ? isUpcoming(e.date.toISOString()) : !isUpcoming(e.date.toISOString())));
    }, [events, dateStatus]);

    const sortedEvents = useMemo(() => {
        if (dateStatus === "upcoming") {
            return [...filteredEvents].sort((a, b) => a.date.getTime() - b.date.getTime());
        }
        return [...filteredEvents].sort((a, b) => b.date.getTime() - a.date.getTime());
    }, [filteredEvents, dateStatus]);

    const upcomingCount = useMemo(() => (upcoming ?? []).filter((e) => isUpcoming(e.date.toISOString())).length, [upcoming]);
    const pastCount = useMemo(() => (past ?? []).filter((e) => !isUpcoming(e.date.toISOString())).length, [past]);

    const handleShareClick = (event: EventItem) => setShareModal({ isOpen: true, event });
    const handleCloseModal = () => setShareModal({ isOpen: false, event: null });

    return (
        <PageWrapper>
            <Header>
                <Title>{m["events.events"]()}</Title>
                <Filters>
                    <PlainButton
                        noBackground
                        style={{ fontSize: "1rem" }}
                        color={dateStatus === "upcoming" ? "primary" : "default"}
                        onClick={() => showStatus("upcoming")}
                    >
                        {m["events.filters.upcoming"]({ count: upcomingCount })}
                    </PlainButton>
                    <PlainButton
                        noBackground
                        style={{ fontSize: "1rem" }}
                        color={dateStatus === "past" ? "primary" : "default"}
                        onClick={() => showStatus("past")}
                    >
                        {m["events.filters.past"]({ count: pastCount })}
                    </PlainButton>
                </Filters>
            </Header>

            {!events && <LoadError />}

            {events && sortedEvents.length === 0 && (
                <EmptyState>
                    {dateStatus === "upcoming" ? (
                        <>
                            <p>{m["events.noUpcomingEvents.text"]()}</p>
                            <RightArrowButton onClick={() => showStatus("past")} color="secondary">
                                {m["events.noUpcomingEvents.button"]()}
                            </RightArrowButton>
                        </>
                    ) : (
                        <p>{m["events.noEvents"]()}</p>
                    )}
                </EmptyState>
            )}

            {events && (
                <PageReveal key={dateStatus}>
                    <EventsGrid>
                        {sortedEvents.map((event) => (
                            <EventCard key={event.slug} event={event} onShare={handleShareClick} wrapped={christmas && dateStatus === "upcoming"} />
                        ))}
                    </EventsGrid>
                </PageReveal>
            )}

            <Modal isOpen={shareModal.isOpen} onClose={handleCloseModal} title={m["events.share.title"]()}>
                <p style={{ marginTop: 0, marginBottom: 32 }}>
                    {shareModal.event &&
                        (() => {
                            let message = m["events.share.description"]({
                                title: shareModal.event.title,
                                date: new Date(shareModal.event.date).toLocaleString(locale, {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    hour12: false
                                })
                            }) as string;
                            if (message.endsWith("..")) message = message.slice(0, -1);
                            return message;
                        })()}
                </p>
                <TextField
                    fullWidth
                    variant="outlined"
                    label={m["events.share.linkLabel"]()}
                    value={shareModal.event ? shareModal.event.blogUrl || `${window.location.origin}/events/${shareModal.event.slug}` : ""}
                    slotProps={{
                        input: {
                            readOnly: true,
                            endAdornment: (
                                <InputAdornment position="end">
                                    <CopyButton
                                        content={
                                            shareModal.event ? shareModal.event.blogUrl || `${window.location.origin}/events/${shareModal.event.slug}` : ""
                                        }
                                        iconSize={22}
                                        style={{ marginRight: -8 }}
                                    />
                                </InputAdornment>
                            )
                        }
                    }}
                />
            </Modal>
        </PageWrapper>
    );
}
