"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import styled from "styled-components";

// 3.14, and then its next 48 decimals, four at a time
const GROUPS = "3.14159265358979323846264338327950288419716939937510".match(/.{4}/g)!;
const COLORS = ["blue", "red", "yellow", "green"].map((name) => `var(--google-${name})`);

// The coins are always there. As dots they're smaller and closer, exactly where the dots of any other day are
const Row = styled.div`
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 6px;
    width: fit-content;
    height: 10px;
    margin-inline: auto;
    cursor: default;
    user-select: none;
    font: 700 19px/32px var(--font-title);

    /* More room for the pointer */
    &::before {
        content: "";
        position: absolute;
        inset: -16px -8px;
    }

    .coin {
        position: relative;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        text-align: center;
        color: var(--color-white);
        transition: transform 0.8s cubic-bezier(0.45, 0, 0.15, 1);
    }
    .character {
        display: block;
        transition: opacity 0.35s ease-out 0.5s;
    }
    /* The decimal point, or it'd get lost in its coin */
    .point {
        transform: translateY(-3px) scale(1.7);
    }

    &.dots .coin {
        transform: translateX(calc((1.5 - var(--i)) * 18px)) scale(0.3125);
    }
    &.dots .character {
        opacity: 0;
    }
`;

/** For Pi Day: the hero's four dots grow into coins with 3.14, and with the pointer over them the decimals go by. */
export default function PiDots({ fromDots }: { /** Start as dots, instead of already being 3.14 */ fromDots: boolean }) {
    const row = useRef<HTMLDivElement>(null);
    const timer = useRef<ReturnType<typeof setInterval>>(undefined);
    const [group, setGroup] = useState(fromDots ? -1 : 0);
    const shown = useRef(group);

    // After the title's own animation
    useEffect(() => {
        const wait = fromDots ? setTimeout(() => setGroup((now) => Math.max(now, 0)), 1700) : undefined;
        return () => {
            clearTimeout(wait);
            clearInterval(timer.current);
        };
    }, [fromDots]);

    useLayoutEffect(() => {
        const before = shown.current;
        shown.current = group;
        // From dots to coins it's a transition
        if (before === group || before < 0) return;
        if (document.documentElement.hasAttribute("data-reduce-motion")) return;
        [...row.current!.children].forEach((character, i) =>
            character.animate([{ transform: "rotateX(90deg)", opacity: 0 }, {}], { duration: 260, delay: i * 50, fill: "backwards", easing: "ease-out" })
        );
    }, [group]);

    // They go by once and stop at 3.14, because on touch screens the pointer never leaves
    const run = () => {
        clearInterval(timer.current);
        let next = 1;
        setGroup(next);
        timer.current = setInterval(() => {
            next = (next + 1) % GROUPS.length;
            setGroup(next);
            if (next === 0) clearInterval(timer.current);
        }, 950);
    };
    const stop = () => {
        clearInterval(timer.current);
        setGroup(0);
    };

    return (
        <Row
            ref={row}
            className={group < 0 ? "dots" : undefined}
            aria-hidden="true"
            onPointerEnter={run}
            onPointerLeave={(e) => e.pointerType === "mouse" && stop()}
        >
            {[...GROUPS[Math.max(group, 0)]].map((character, i) => (
                <span key={i} className="coin" style={{ "--i": i, background: COLORS[i] } as React.CSSProperties}>
                    <span className={character === "." ? "character point" : "character"}>{character}</span>
                </span>
            ))}
        </Row>
    );
}
