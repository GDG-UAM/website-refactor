import styled from "styled-components";

export const Garland = styled.svg`
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 240px;
    /* Over the title's box, which is wider than its text and would catch the clicks on the lowest bulbs */
    z-index: 1;
    overflow: visible;
    pointer-events: none;

    .cable {
        fill: none;
        stroke: #24483a;
        stroke-width: 2.4;
    }
    /* Second strand, twisted around the first one */
    .strand {
        fill: none;
        stroke: #4d8069;
        stroke-width: 1.1;
        stroke-dasharray: 3.5 4;
    }

    /* Only the bulb itself can be clicked, and not its glow, with a bit more room for fingers */
    .hit {
        fill: none;
        stroke-width: 5;
        pointer-events: all;
        cursor: pointer;

        @media (pointer: coarse) {
            stroke-width: 18;
        }
    }

    .lit {
        transition: opacity 0.18s ease-out;
    }
    [data-off] .lit {
        opacity: 0;
    }

    /* They come on one after another while the cable falls */
    .power {
        animation: powerOn 0.45s ease-out calc(0.5s + var(--i) * 45ms) backwards;
    }

    @keyframes powerOn {
        0% {
            opacity: 0;
        }
        35% {
            opacity: 1;
        }
        55% {
            opacity: 0.35;
        }
        100% {
            opacity: 1;
        }
    }

    @media print {
        display: none;
    }
`;
