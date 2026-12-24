import styled from "styled-components";
import { FLAG } from "#/components/pages/index/pride";

const HEART = "M16 28C5 20 2 14 3 9C4.5 3 12 2 16 8C20 2 27.5 3 29 9C30 14 27 20 16 28Z";

// On the top right corner of the logo
const Heart = styled.svg`
    position: absolute;
    top: -4px;
    left: 22px;
    width: 18px;
    overflow: visible;
    pointer-events: none;
    transform: rotate(12deg);
`;

/** For the logo in the top bar: a heart with the flag's stripes, and a white edge so that it stands out from the logo. */
export default function PrideHeart() {
    return (
        <Heart viewBox="0 0 32 32" aria-hidden="true">
            <clipPath id="pride-heart">
                <path d={HEART} />
            </clipPath>
            <path d={HEART} fill="#fff" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
            <g clipPath="url(#pride-heart)">
                {FLAG.map((color, i) => (
                    <rect key={color} y={4 + i * 4} width="32" height="4.2" fill={color} />
                ))}
            </g>
        </Heart>
    );
}
