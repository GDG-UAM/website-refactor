"use client";

import * as React from "react";
import { closeness, hangLights, push, settle, step } from "#/lib/lightString";
import { Garland } from "./ChristmasLights.styles";

const COLORS = ["blue", "red", "yellow", "green"].map((name) => `var(--google-${name})`);
const GLASS = "M-3.4 4C-6.6 7.5 -7 12.5 -4.9 16.6C-3.6 19.2 -1.6 21.4 0 23C1.6 21.4 3.6 19.2 4.9 16.6C7 12.5 6.6 7.5 3.4 4Z";
const GLOW = 0.5; // With the pointer away

const reducedMotion = () => document.documentElement.hasAttribute("data-reduce-motion");

/**
 * Lights hanging over the hero. The cable swings when the pointer brushes past it, the bulbs near it shine brighter and a
 * click turns one off or on. Only decoration, so it's hidden from screen readers and can't be reached with the keyboard.
 */
export default function ChristmasLights({ drop }: { /** Fall into place, instead of being there from the start */ drop: boolean }) {
    const root = React.useRef<SVGSVGElement>(null);
    const [size, setSize] = React.useState<{ width: number; height: number; first: boolean }>();

    React.useEffect(() => {
        const hero = root.current!.parentElement!;
        const observer = new ResizeObserver(() => {
            const { clientWidth: width, clientHeight: height } = hero;
            setSize((old) => (old?.width === width && old.height === height ? old : { width, height, first: !old }));
        });
        observer.observe(hero);
        return () => observer.disconnect();
    }, []);

    const bulbCount = React.useMemo(() => (size ? hangLights(size.width, size.height).bulbs.length : 0), [size]);

    React.useEffect(() => {
        if (!size) return;
        const svg = root.current!;
        const cables = svg.querySelectorAll<SVGPathElement>(".cable, .strand");
        const bulbs = [...svg.querySelectorAll<SVGGElement>(".bulb")];
        const glows = bulbs.map((bulb) => bulb.querySelector<SVGCircleElement>(".glow")!);
        const brightness = bulbs.map(() => 0);

        const string = hangLights(size.width, size.height);
        let pointer: { x: number; y: number } | undefined;
        let frame = 0;
        let lastTime = 0;
        let pending = 0;

        const draw = () => {
            // Curves between the middles of the segments, or the corners would show
            const { points } = string;
            let path = `M${points[0].x} ${points[0].y}`;
            for (let i = 1; i < points.length; i++) {
                const { x, y, fixed } = points[i];
                const next = points[i + 1];
                path += fixed ? `L${x} ${y}` : `Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + next.x) / 2).toFixed(1)} ${((y + next.y) / 2).toFixed(1)}`;
            }
            cables.forEach((cable) => cable.setAttribute("d", path));

            let changing = false;
            string.bulbs.forEach(({ on, tip }, i) => {
                const angle = (Math.atan2(on.x - tip.x, tip.y - on.y) * 180) / Math.PI;
                bulbs[i].setAttribute("transform", `translate(${on.x.toFixed(1)} ${on.y.toFixed(1)}) rotate(${angle.toFixed(1)})`);
                const target = pointer ? closeness(tip, pointer.x, pointer.y, 130) : 0;
                if (Math.abs(target - brightness[i]) > 0.005) changing = true;
                brightness[i] += (target - brightness[i]) * 0.14;
                glows[i].setAttribute("opacity", (GLOW + (1 - GLOW) * brightness[i]).toFixed(3));
                glows[i].setAttribute("r", (24 + 12 * brightness[i]).toFixed(1));
            });
            return changing;
        };

        // The same speed on every screen, whatever its refresh rate, and it stops when nothing moves
        const tick = (time: number) => {
            pending = Math.min(pending + (time - lastTime) * 0.06, 4);
            lastTime = time;
            let moving = true;
            for (; pending >= 1; pending--) moving = step(string);
            const changing = draw();
            frame = moving || changing ? requestAnimationFrame(tick) : 0;
        };
        const wake = () => {
            if (frame) return;
            lastTime = performance.now();
            frame = requestAnimationFrame(tick);
        };

        const onMove = (e: PointerEvent) => {
            const box = svg.getBoundingClientRect();
            const last = pointer;
            const now = { x: e.clientX - box.left, y: e.clientY - box.top };
            pointer = now.y > -20 && now.y < box.height + 80 ? now : undefined;
            if (last && pointer && !reducedMotion()) push(string, now.x, now.y, now.x - last.x, now.y - last.y);
            if (pointer || last) wake();
        };
        const onLeave = () => {
            pointer = undefined;
            wake();
        };
        const onClick = (e: MouseEvent) => {
            const bulb = (e.target as Element).closest<SVGGElement>(".bulb");
            if (!bulb) return;
            bulb.toggleAttribute("data-off");
            const { tip } = string.bulbs[bulbs.indexOf(bulb)];
            if (!reducedMotion()) push(string, tip.x, tip.y, 0, 22);
            wake();
        };

        if (!drop || !size.first || reducedMotion()) {
            settle(string);
            draw();
        } else wake();

        window.addEventListener("pointermove", onMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", onLeave);
        svg.addEventListener("click", onClick);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("pointermove", onMove);
            document.documentElement.removeEventListener("pointerleave", onLeave);
            svg.removeEventListener("click", onClick);
        };
    }, [size, drop]);

    return (
        <Garland ref={root} aria-hidden="true">
            <defs>
                {COLORS.map((color, i) => (
                    <React.Fragment key={color}>
                        <radialGradient id={`light-glow-${i}`}>
                            <stop offset="0.15" stopColor={color} stopOpacity="0.75" />
                            <stop offset="0.5" stopColor={color} stopOpacity="0.22" />
                            <stop offset="1" stopColor={color} stopOpacity="0" />
                        </radialGradient>
                        <radialGradient id={`light-glass-${i}`} cx="0.5" cy="0.42" r="0.62">
                            <stop offset="0" stopColor={`color-mix(in srgb, ${color} 25%, #fff)`} />
                            <stop offset="0.45" stopColor={`color-mix(in srgb, ${color} 85%, #fff)`} />
                            <stop offset="1" stopColor={color} />
                        </radialGradient>
                    </React.Fragment>
                ))}
            </defs>
            <path className="cable" />
            <path className="strand" />
            {Array.from({ length: bulbCount }, (_, i) => {
                const color = i % COLORS.length;
                return (
                    <g key={i} className="bulb" style={{ "--i": i } as React.CSSProperties}>
                        {/* Nobody hangs them all perfectly straight */}
                        <g transform={`rotate(${((i * 37) % 29) - 14})`}>
                            <path d={GLASS} fill={`color-mix(in srgb, ${COLORS[color]} 38%, var(--color-gray-400))`} />
                            <g className="lit">
                                <g className="power">
                                    <circle className="glow" cy="13" r="24" opacity={GLOW} fill={`url(#light-glow-${color})`} />
                                    <path d={GLASS} fill={`url(#light-glass-${color})`} />
                                </g>
                            </g>
                            <path d="M-3.4 8.5Q-4.6 12 -3 15.5" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" opacity="0.75" />
                            <rect x="-3.6" y="-2" width="7.2" height="6.6" rx="1.4" fill="#24483a" />
                            <path d="M-3.6 2.4H3.6" stroke="#4d8069" strokeWidth="0.9" />
                            <path className="hit" d={GLASS} />
                        </g>
                    </g>
                );
            })}
        </Garland>
    );
}
