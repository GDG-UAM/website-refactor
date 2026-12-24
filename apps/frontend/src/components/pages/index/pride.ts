import { useEffect, type RefObject } from "react";

// The flag's colours. The yellow is a bit darker, or it couldn't be seen on the light background
export const FLAG = ["#e40303", "#ff8c00", "#f7c600", "#008026", "#24408e", "#732982"];

const stripes = (from: number, to: number) => FLAG.map((color, i) => `${color} ${from + (i * (to - from)) / 6}% ${from + ((i + 1) * (to - from)) / 6}%`);

/** For the line under the title, which unfolds from its first fifth like with its usual colours. */
export const FLAG_LINE = `linear-gradient(90deg, ${[...stripes(0, 20), ...stripes(20, 100)].join(", ")})`;

// How long the paint takes to show, lasts and takes to fade
const [RISE, HOLD, FADE] = [100, 700, 1100];
const TOTAL = RISE + HOLD + FADE;

/** Shows the flag through the title's letters as the pointer goes over them, and then they fade back. */
export function usePridePaint(
    title: RefObject<HTMLElement | null>,
    { enabled, wave }: { enabled: boolean; /** Also from side to side, once the title is in place */ wave: boolean }
) {
    useEffect(() => {
        if (!enabled) return;
        const letters = [...title.current!.querySelectorAll<HTMLElement>(".letter, .gletter")];
        const paints = new Map<HTMLElement, Animation>();

        const paint = (letter: HTMLElement, delay = 0) => {
            const wet = paints.get(letter);
            if (wet?.playState === "running") {
                const start = wet.effect!.getTiming().delay!;
                wet.currentTime = Math.max(start, Math.min(Number(wet.currentTime), start + RISE));
                return;
            }
            const color = "transparent";
            const animation = letter.animate([{}, { color, offset: RISE / TOTAL }, { color, offset: (RISE + HOLD) / TOTAL }, {}], { duration: TOTAL, delay });
            // Not always there, or the flag's colours would show around the dark letters
            letter.classList.add("painted");
            animation.onfinish = () => letter.classList.remove("painted");
            paints.set(letter, animation);
        };

        let last: { x: number; y: number } | undefined;
        const onMove = ({ clientX, clientY, type }: PointerEvent) => {
            const from = last && type === "pointermove" ? last : { x: clientX, y: clientY };
            last = { x: clientX, y: clientY };
            const [dx, dy] = [clientX - from.x, clientY - from.y];
            for (const letter of letters) {
                const box = letter.getBoundingClientRect();
                const [x, y] = [box.x + box.width / 2 - from.x, box.y + box.height / 2 - from.y];
                // To the whole way since the last event, or a fast pointer would miss letters
                const along = dx || dy ? Math.max(0, Math.min(1, (x * dx + y * dy) / (dx * dx + dy * dy))) : 0;
                if (Math.hypot(x - along * dx, y - along * dy) < box.height / 2) paint(letter);
            }
        };

        const timer = setTimeout(() => {
            if (!wave || document.documentElement.hasAttribute("data-reduce-motion")) return;
            const places = letters.map((letter) => letter.getBoundingClientRect().x);
            letters.forEach((letter, i) => paint(letter, (places[i] - Math.min(...places)) * 0.9));
        }, 2300);

        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("pointerdown", onMove, { passive: true });
        return () => {
            clearTimeout(timer);
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerdown", onMove);
        };
    }, [title, enabled, wave]);
}
