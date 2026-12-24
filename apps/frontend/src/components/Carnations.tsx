type Tones = [string, string, string];

export const RED: Tones = ["#b3141f", "#e0303a", "#f4646a"];
const WHITE: Tones = ["#e3d3d3", "#fff", "#f6e4e4"];

/** Circle with a wavy edge, like a carnation's petals. */
function ruffle(radius: number, waves: number, depth = 0.18, turn = 0) {
    const at = (k: number, r: number) => {
        const angle = (k / (waves * 2)) * Math.PI * 2 + turn;
        return `${(Math.cos(angle) * r).toFixed(2)} ${(Math.sin(angle) * r).toFixed(2)}`;
    };
    let path = `M${at(0, radius * (1 - depth))}`;
    for (let k = 1; k <= waves * 2; k += 2) path += `Q${at(k, radius * (1 + depth))} ${at(k + 1, radius * (1 - depth))}`;
    return `${path}Z`;
}

const PETALS = [ruffle(11, 11), ruffle(8.2, 9, 0.2, 0.4), ruffle(5.2, 7, 0.24, 0.9), ruffle(2.4, 5, 0.3, 0.2)];
const EDGE = ruffle(12.8, 11);

/** A flower seen from the front. `tones` go from the outer petals to the inner ones. */
export function Bloom({ tones }: { tones: Tones }) {
    return (
        <>
            <path d={PETALS[0]} fill={tones[0]} />
            <path d={PETALS[1]} fill={tones[1]} transform="translate(0.4 -0.5)" />
            <path d={PETALS[2]} fill={tones[2]} transform="translate(-0.3 -0.2)" />
            <path d={PETALS[3]} fill={tones[0]} />
        </>
    );
}

/** For San Isidro: a red carnation and a white one, with a white edge so that they stand out from the logo. */
export default function Carnations({ className }: { className?: string }) {
    return (
        <svg className={className} viewBox="-16 -16 32 32" overflow="visible" aria-hidden="true">
            <path d="M0 0C4 -5 12 -6 17 -1C12 4 5 4 0 0Z" transform="rotate(75) translate(5 0)" fill="#2f8f4e" stroke="#fff" strokeWidth="1.2" />
            <g transform="translate(-7 3) scale(0.8)">
                <path d={EDGE} fill="#fff" />
                <path d={PETALS[0]} fill="#c9b4b4" transform="scale(1.055)" />
                <Bloom tones={WHITE} />
            </g>
            <g transform="translate(6 -3) scale(0.92)">
                <path d={EDGE} fill="#fff" />
                <Bloom tones={RED} />
            </g>
        </svg>
    );
}
