"use client";

import { useEffect, useRef, useState } from "react";
import styled from "styled-components";

const COLORS = ["blue", "red", "yellow", "green"].map((name) => `var(--google-${name})`);
// How far each eye is from its dot, in px
const TO_DOT = [17, 12, -12, -17];

const Row = styled.div`
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 3px;
    height: 10px;

    .eye {
        width: 22px;
        height: 22px;
        transition: transform 0.6s cubic-bezier(0.45, 0, 0.15, 1);
    }
    .eye:nth-child(2) {
        margin-right: 19px;
    }
    .ball {
        display: grid;
        place-items: center;
        width: 100%;
        height: 100%;
        border-radius: 50%;
        animation: blink 5.2s linear infinite;
    }
    /* Each pair blinks when it wants */
    .eye:nth-child(n + 3) .ball {
        animation-duration: 6.7s;
        animation-delay: -2s;
    }
    .pupil {
        width: 6px;
        height: 15px;
        border-radius: 50%;
        background: #14101f;
        transform: translate(calc(var(--x, 0) * 5px), calc(var(--y, 0) * 2.5px));
        transition:
            transform 0.12s ease-out,
            opacity 0.25s ease-out 0.4s;
    }

    &.dots .eye {
        transform: translateX(calc(var(--to-dot) * 1px)) scale(0.4545);
    }
    &.dots .ball {
        animation: none;
    }
    &.dots .pupil {
        opacity: 0;
    }

    @keyframes blink {
        0%,
        95%,
        100% {
            transform: none;
        }
        97.5% {
            transform: scaleY(0.08);
        }
    }
`;

/** For Halloween: the hero's four dots open into two pairs of eyes that blink and look at the pointer. */
export default function HalloweenEyes({ fromDots }: { /** Start as dots, instead of already being open */ fromDots: boolean }) {
    const row = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(!fromDots);

    // After the title's own animation
    useEffect(() => {
        const wait = setTimeout(() => setOpen(true), 1700);
        return () => clearTimeout(wait);
    }, []);

    useEffect(() => {
        const eyes = [...row.current!.children] as HTMLElement[];
        // From -1 to 1 in each direction
        const look = (eye: HTMLElement, x: number, y: number) => {
            eye.style.setProperty("--x", x.toFixed(2));
            eye.style.setProperty("--y", y.toFixed(2));
        };
        const onMove = (e: PointerEvent) => {
            for (const eye of eyes) {
                const box = eye.getBoundingClientRect();
                const [dx, dy] = [e.clientX - box.x - box.width / 2, e.clientY - box.y - box.height / 2];
                const far = Math.max(90, Math.hypot(dx, dy));
                look(eye, dx / far, dy / far);
            }
        };
        // A finger also leaves when it's lifted, and then they keep looking there
        const onLeave = (e: PointerEvent) => e.pointerType === "mouse" && eyes.forEach((eye) => look(eye, 0, 0));
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("pointerdown", onMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", onLeave);
        return () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerdown", onMove);
            document.documentElement.removeEventListener("pointerleave", onLeave);
        };
    }, []);

    return (
        <Row ref={row} className={open ? undefined : "dots"} aria-hidden="true">
            {COLORS.map((color, i) => (
                <span key={color} className="eye" style={{ "--to-dot": TO_DOT[i] } as React.CSSProperties}>
                    <span className="ball" style={{ background: color }}>
                        <span className="pupil" />
                    </span>
                </span>
            ))}
        </Row>
    );
}
