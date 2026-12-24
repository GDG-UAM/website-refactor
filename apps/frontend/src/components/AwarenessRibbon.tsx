"use client";

import { useState } from "react";
import Tooltip from "@mui/material/Tooltip";
import * as m from "#/paraglide/messages";
import type { Season } from "#/lib/season";

const PURPLE = "#7b35ab";
const RIBBONS: Partial<Record<Season, { color: string; name: () => string }>> = {
    cancer: { color: "#a98bd9", name: m["season.cancer"] },
    womensDay: { color: PURPLE, name: m["season.womensDay"] },
    mentalHealth: { color: "#5cb531", name: m["season.mentalHealth"] },
    breastCancer: { color: "#f0609f", name: m["season.breastCancer"] },
    genderViolence: { color: PURPLE, name: m["season.genderViolence"] }
};

const SHAPE = "M31 47L13 22C7 12 12 5 20 5C28 5 33 12 27 22L9 47";

/**
 * Ribbon of the day, if today has one, with the day's name on hover (or on tap). It doesn't move, out of respect for what
 * it stands for.
 */
export default function AwarenessRibbon({ season, className }: { season?: Season | null; className?: string }) {
    const [open, setOpen] = useState(false);
    const ribbon = season && RIBBONS[season];
    if (!ribbon) return null;

    // The click is for taps: they end before the tooltip's own timer for touch screens runs
    return (
        <Tooltip title={ribbon.name()} arrow enterDelay={0} leaveTouchDelay={3000} open={open} onOpen={() => setOpen(true)} onClose={() => setOpen(false)}>
            <svg className={className} viewBox="0 0 40 52" fill="none" strokeWidth="10" overflow="visible" role="img" onClick={() => setOpen(true)}>
                {/* So that the name also shows with the pointer between the two ends */}
                <rect width="40" height="52" fill="transparent" />
                {/* White edge, so that it stands out from the logo */}
                <g className="edge">
                    <path d={SHAPE} stroke="#fff" strokeWidth="15" strokeLinecap="square" />
                    <ellipse cx="20" cy="16" rx="7" ry="9" fill="#fff" />
                </g>
                <path d={SHAPE} stroke={ribbon.color} />
                {/* The end that goes behind is darker, and the other one crosses over it */}
                <path d="M31 47L20 31.7" stroke="#1b1030" strokeOpacity="0.32" />
                <path d="M27 22L9 47" stroke={ribbon.color} />
            </svg>
        </Tooltip>
    );
}
