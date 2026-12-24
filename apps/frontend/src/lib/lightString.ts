/** A cable with bulbs hanging from fixed hooks. It has weight: it falls, swings when it's pushed and comes to rest. */

type Point = { x: number; y: number; lastX: number; lastY: number; fixed: boolean };
type Bulb = { on: Point; tip: Point };

const SEGMENT = 14; // Between points of the cable, in px
const BULB_LENGTH = 12;
const GRAVITY = 0.22;
const DRAG = 0.975;
const REACH = 80; // How far the pointer moves the air

export type LightString = { points: Point[]; bulbs: Bulb[]; gap: number; quietFrames: number };

/** Hooks in fractions of the width, and how much the cable hangs after each one. There's always one in the middle, over the title. */
const WIDE = [
    { at: 0, drop: 140 },
    { at: 0.23, drop: 84 },
    { at: 0.5, drop: 72 },
    { at: 0.74, drop: 150 },
    { at: 1, drop: 0 }
];
const NARROW = [
    { at: 0, drop: 62 },
    { at: 0.5, drop: 78 },
    { at: 1, drop: 0 }
];

const point = (x: number, y: number, fixed = false): Point => ({ x, y, lastX: x, lastY: y, fixed });

export function hangLights(width: number, height: number): LightString {
    const hooks = width < 900 ? NARROW : WIDE;
    const bulbEvery = width < 640 ? 3 : 4;
    // Without bulbs next to the hooks: the top bar would hide half of them and, on short screens, they'd be over the title's dots
    const margin = bulbEvery - 1 + (height < 640 ? 2 : 0);
    // Less cable on short screens, where the title is close to the top
    const scale = Math.min(1, Math.max(0.4, (height - 420) / 330));

    const points = [point(0, -6, true)];
    const bulbs: Bulb[] = [];
    let gap = 0;
    hooks.slice(1).forEach((hook, i) => {
        const span = (hook.at - hooks[i].at) * width;
        const drop = Math.min(hooks[i].drop * scale, span * 0.42);
        // Every stretch has the same distance between points, and what changes is how many it has
        const length = span + (8 * drop * drop) / (3 * span);
        const count = Math.round(length / SEGMENT);
        const firstBulb = margin + Math.floor(((count - 2 * margin) % bulbEvery) / 2);
        for (let n = 1; n <= count; n++) {
            const along = n / count;
            const p = point((hooks[i].at + (hook.at - hooks[i].at) * along) * width, -6, n === count);
            // Let go with the middle going down first, so that it falls in a curve
            p.lastY -= drop * 0.2 * along * (1 - along);
            points.push(p);
            if (n >= firstBulb && n <= count - margin && (n - firstBulb) % bulbEvery === 0) {
                bulbs.push({ on: p, tip: { ...p, y: p.y + BULB_LENGTH, lastY: p.lastY + BULB_LENGTH } });
            }
        }
        gap = Math.max(gap, length / count);
    });

    return { points, bulbs, gap, quietFrames: 0 };
}

function move(p: Point) {
    if (p.fixed) return;
    const vx = (p.x - p.lastX) * DRAG;
    const vy = (p.y - p.lastY) * DRAG;
    p.lastX = p.x;
    p.lastY = p.y;
    p.x += vx;
    p.y += vy + GRAVITY;
}

/** Moves the string 1/60 s forward. Returns whether it's still moving. */
export function step(string: LightString): boolean {
    const { points, bulbs, gap } = string;
    points.forEach(move);
    for (const { tip } of bulbs) move(tip);

    for (let pass = 0; pass < 24; pass++) {
        for (let i = 1; i < points.length; i++) {
            const a = points[i - 1];
            const b = points[i];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const distance = Math.hypot(dx, dy);
            // A cable can go slack but it doesn't stretch
            if (distance <= gap || (a.fixed && b.fixed)) continue;
            const pull = (distance - gap) / distance / (a.fixed || b.fixed ? 1 : 2);
            if (!a.fixed) {
                a.x += dx * pull;
                a.y += dy * pull;
            }
            if (!b.fixed) {
                b.x -= dx * pull;
                b.y -= dy * pull;
            }
        }
    }

    for (const { on, tip } of bulbs) {
        const dx = tip.x - on.x;
        const dy = tip.y - on.y;
        const k = BULB_LENGTH / (Math.hypot(dx, dy) || 1);
        tip.x = on.x + dx * k;
        tip.y = on.y + dy * k;
    }

    let fastest = 0;
    for (const p of points) fastest = Math.max(fastest, Math.abs(p.x - p.lastX), Math.abs(p.y - p.lastY));
    for (const { tip: p } of bulbs) fastest = Math.max(fastest, Math.abs(p.x - p.lastX), Math.abs(p.y - p.lastY));
    // For a while, because at the end of each swing it's also almost still
    string.quietFrames = fastest < 0.015 ? string.quietFrames + 1 : 0;
    return string.quietFrames < 30;
}

/** 1 next to the pointer, 0 out of its reach. */
export const closeness = (p: { x: number; y: number }, x: number, y: number, reach = REACH) => Math.max(0, 1 - Math.hypot(p.x - x, p.y - y) / reach);

/** The pointer has moved (dx, dy) and is now at (x, y): it drags what's near along with it. */
export function push({ points, bulbs }: LightString, x: number, y: number, dx: number, dy: number, strength = 0.035) {
    const limit = (d: number) => Math.max(-40, Math.min(40, d)) * strength;
    for (const p of [...points, ...bulbs.map((b) => b.tip)]) {
        const near = closeness(p, x, y) ** 2;
        p.lastX -= limit(dx) * near;
        p.lastY -= limit(dy) * near;
    }
}

/** Lets it fall until it stops, without showing it. */
export function settle(string: LightString) {
    for (let i = 0; i < 1500 && step(string); i++);
}
