import styled from "styled-components";

const RED = "#ea4335";
const DARK_RED = "#b3261e";

// Drawn with the ribbon horizontal and the bow at 0,0, and then turned to go around the card's corner.
// Small, because the events' images usually have text
const Ribbon = styled.svg`
    position: absolute;
    top: 0;
    left: 0;
    width: 120px;
    height: 120px;
    overflow: visible;
    pointer-events: none;
    filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3));

    path,
    g {
        transition:
            transform 0.2s ease-out,
            d 0.2s ease-out;
    }

    .band {
        d: path("M-90 0Q0 0 90 0");
    }

    /* With the pointer over the card, the ribbon goes slack and the bow droops, as if someone had pulled it a little */
    :hover > &,
    :focus-within > & {
        .band {
            d: path("M-90 0Q0 13 90 0");
        }
        .bow {
            transform: translateY(6.5px);
        }
        .left {
            transform: rotate(-15deg) scale(0.9);
        }
        .right {
            transform: rotate(15deg) scale(0.9);
        }
        .tails {
            transform: scale(1.12, 1.18);
        }
    }
`;

const LOOP = "M0 0C-9 -15 -29 -22 -36 -12C-41 -3 -35 11 -25 11C-15 10.500 -6 5 0 0Z";
const LOOP_INSIDE = "M-9 -1C-16 -9 -26 -12.500 -30.500 -7C-33 -1 -29 5 -23 5C-17 5 -12 2 -9 -1Z";
const TAIL = "M-2 1C-6 12 -13 19 -19 32L-10.500 30L-7 38C-2 25 3 14 3 3Z";

/** Gift ribbon around the corner of an event's card. It loosens when the pointer is over the card. */
export default function GiftRibbon() {
    return (
        <Ribbon viewBox="0 0 120 120" aria-hidden="true">
            <g transform="translate(31 31) rotate(-45) scale(0.68)">
                <path className="band" d="M-90 0Q0 0 90 0" fill="none" stroke={RED} strokeWidth="17" />
                <path className="band" d="M-90 0Q0 0 90 0" fill="none" stroke={DARK_RED} strokeWidth="11" />
                <path className="band" d="M-90 0Q0 0 90 0" fill="none" stroke={RED} strokeWidth="9" />
                <g className="bow">
                    <g className="tails" fill={DARK_RED}>
                        <path d={TAIL} />
                        <path d={TAIL} transform="scale(-1 0.92)" />
                    </g>
                    <g className="left">
                        <path d={LOOP} fill={RED} stroke={DARK_RED} strokeWidth="1.2" />
                        <path d={LOOP_INSIDE} fill={DARK_RED} />
                    </g>
                    <g className="right">
                        <g transform="scale(-1 1)">
                            <path d={LOOP} fill={RED} stroke={DARK_RED} strokeWidth="1.2" />
                            <path d={LOOP_INSIDE} fill={DARK_RED} />
                        </g>
                    </g>
                    <rect x="-7" y="-7.5" width="14" height="15" rx="5" fill={RED} stroke={DARK_RED} strokeWidth="1.2" />
                </g>
            </g>
        </Ribbon>
    );
}
