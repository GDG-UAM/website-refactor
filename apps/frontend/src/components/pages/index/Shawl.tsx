"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import styled from "styled-components";
import { Bloom, RED } from "#/components/Carnations";
import { createLoop } from "#/lib/loop";

const CLOTH = "#fbf1de";
const THREAD = "#cfa970";
const FLOWERS: [string, string, string][] = [RED, ["#c2456b", "#ee7f9d", "#ffc2d0"], ["#c98a12", "#f5bd3d", "#ffe09a"], RED];
const TASSEL_GAP = 11;
const STRANDS = [-4.2, -1.5, 1.4, 4.1];

const Cloth = styled.svg`
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 320px;
    overflow: visible;
    pointer-events: none;
    filter: drop-shadow(0 2px 5px rgba(60, 20, 20, 0.18));
    animation: shawlIn 0.8s cubic-bezier(0.2, 0.8, 0.3, 1) backwards;

    @keyframes shawlIn {
        from {
            transform: translateY(-320px);
        }
    }

    @media print {
        display: none;
    }
`;

/** Where everything goes, for a hero of this size. */
function cutShawl(width: number, height: number) {
    // Smaller on small and short screens
    const scale = Math.min(1, Math.max(0.3, (height - 420) / 330), 0.62 + width / 2400);
    // How far down the cloth reaches: it hangs from the right corner
    const hem = (x: number) => (x < width * 0.6 ? 0 : 235 * scale * ((Math.min(x, width) / width - 0.6) / 0.4) ** 1.15);

    let edge = "";
    for (let x = 0; x <= width + 8; x += 8) edge += `L${x} ${hem(x).toFixed(1)}`;

    const flowers = [];
    const step = 50 * scale + 4;
    for (let row = 0; row < 6; row++) {
        for (let i = 0, x = row % 2 ? step : step / 2; x < width + step; x += step, i++) {
            const y = hem(x) - (17 + row * 38) * scale;
            if (y < 2 || hem(x) < 20 * scale) continue;
            const slope = (Math.atan2(hem(x + 8) - hem(x - 8), 16) * 180) / Math.PI;
            const big = (i + row) % 2 === 0;
            const place = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${slope.toFixed(1)}) scale(${(big ? 0.95 : 0.6) * scale})`;
            flowers.push({ place, big, tones: FLOWERS[(i + row * 2) % FLOWERS.length] });
        }
    }

    // The tassels, and the net that holds them to the cloth
    const tassels = [];
    let net = "";
    for (let x = TASSEL_GAP / 2; x < width; x += TASSEL_GAP) {
        if (hem(x) < 3) continue;
        const y = hem(x) + 9 * scale;
        tassels.push({ x, y, length: (52 + ((tassels.length * 7) % 5)) * scale });
        const [left, right] = [x - TASSEL_GAP / 2, x + TASSEL_GAP / 2];
        net += `M${left} ${hem(left).toFixed(1)}L${x} ${y.toFixed(1)}L${right} ${hem(right).toFixed(1)}`;
    }

    return { cloth: `M0 -20${edge}L${width + 8} -20Z`, seam: `M${edge.slice(1)}`, flowers, tassels, net };
}

/** For San Isidro: a Manila shawl hanging from the hero's corner. Its fringe sways when the pointer brushes past it. */
export default function Shawl({ drop }: { /** Fall into place, instead of being there from the start */ drop: boolean }) {
    const root = useRef<SVGSVGElement>(null);
    const fringe = useRef<SVGPathElement>(null);
    const [size, setSize] = useState<{ width: number; height: number; first: boolean }>();

    useEffect(() => {
        const hero = root.current!.parentElement!;
        const observer = new ResizeObserver(() => {
            const { clientWidth: width, clientHeight: height } = hero;
            setSize((old) => (old?.width === width && old.height === height ? old : { width, height, first: !old }));
        });
        observer.observe(hero);
        return () => observer.disconnect();
    }, []);

    const shawl = useMemo(() => size && cutShawl(size.width, size.height), [size]);

    useEffect(() => {
        if (!shawl) return;
        const { tassels } = shawl;
        const reducedMotion = () => document.documentElement.hasAttribute("data-reduce-motion");
        // How far each tassel is from hanging straight, and its speed
        const away = tassels.map(() => 0);
        const speed = tassels.map(() => 0);

        const step = () => {
            let fastest = 0;
            for (let i = 0; i < tassels.length; i++) {
                // Each one pulls a bit from the ones next to it
                const pull = (away[i - 1] ?? away[i]) + (away[i + 1] ?? away[i]) - 2 * away[i];
                speed[i] = (speed[i] - away[i] * 0.018 + pull * 0.09) * 0.955;
            }
            for (let i = 0; i < tassels.length; i++) {
                away[i] += speed[i];
                fastest = Math.max(fastest, Math.abs(speed[i]), Math.abs(away[i]) * 0.05);
            }
            return fastest > 0.01;
        };
        const draw = () => {
            let path = "";
            tassels.forEach(({ x, y, length }, i) => {
                const dx = Math.max(-length * 0.85, Math.min(length * 0.85, away[i]));
                const drop = Math.sqrt(length * length - dx * dx);
                for (const spread of STRANDS) {
                    const middle = `${(x + spread * 0.9 + dx * 0.2).toFixed(1)} ${(y + drop * 0.55).toFixed(1)}`;
                    path += `M${x.toFixed(1)} ${y.toFixed(1)}Q${middle} ${(x + spread + dx).toFixed(1)} ${(y + drop - Math.abs(spread) * 0.5).toFixed(1)}`;
                }
            });
            fringe.current!.setAttribute("d", path);
        };
        const loop = createLoop(step, draw);

        let last: { x: number; y: number } | undefined;
        const onMove = (e: PointerEvent) => {
            const box = root.current!.getBoundingClientRect();
            const now = { x: e.clientX - box.left, y: e.clientY - box.top };
            if (last && !reducedMotion()) {
                const push = Math.max(-40, Math.min(40, now.x - last.x));
                tassels.forEach(({ x, y, length }, i) => {
                    const near = 1 - Math.abs(x - now.x) / 45;
                    if (near <= 0 || now.y < y - 25 || now.y > y + length + 15) return;
                    speed[i] += push * near * 0.11;
                    loop.wake();
                });
            }
            last = now;
        };

        draw();
        if (drop && size!.first && !reducedMotion()) {
            tassels.forEach((_, i) => (speed[i] = 1.6 * Math.sin(i * 0.12)));
            loop.wake();
        }
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => {
            loop.stop();
            window.removeEventListener("pointermove", onMove);
        };
    }, [shawl, size, drop]);

    return (
        <Cloth ref={root} aria-hidden="true">
            {shawl && (
                <>
                    <path d={shawl.net} fill="none" stroke={THREAD} strokeWidth="1.1" />
                    <path ref={fringe} fill="none" stroke={THREAD} strokeWidth="1.1" strokeLinecap="round" />
                    <path d={shawl.cloth} fill={CLOTH} />
                    <path d={shawl.seam} fill="none" stroke="#d8b98a" strokeDasharray="3 2.5" transform="translate(0 -4)" />
                    {shawl.flowers.map(({ place, big, tones }) => (
                        <g key={place} transform={place}>
                            <g fill="#4e9a62">
                                <path d="M9 2C14 -6 23 -8 29 -3C24 4 15 6 9 2Z" />
                                <path d="M-9 -2C-14 6 -23 8 -29 3C-24 -4 -15 -6 -9 -2Z" />
                                {big && <path d="M6 -8C8 -14 14 -18 19 -16C18 -11 12 -7 6 -8Z" />}
                            </g>
                            <Bloom tones={tones} />
                        </g>
                    ))}
                </>
            )}
        </Cloth>
    );
}
