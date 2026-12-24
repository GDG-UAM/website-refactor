import styled from "styled-components";

// Leaning to the right on the green piece of the logo, without hiding any of its colours
const Hat = styled.svg`
    position: absolute;
    top: -8px;
    left: 14px;
    width: 28px;
    overflow: visible;
    pointer-events: none;
    transform: rotate(22deg);
    transform-origin: 40% 84%;

    .pompom {
        transform-origin: 48px 20px;
        transition: transform 0.5s ease-in-out;
    }
    a:hover > & .pompom {
        transform: rotate(6deg);
    }

    @media print {
        display: none;
    }
`;

/** For the logo in the top bar. */
export default function SantaHat() {
    return (
        <Hat viewBox="0 0 60 50" aria-hidden="true">
            <path d="M5 40C3 19 13 6 28 6C44 6 54 19 55 39C50 33 47.5 29 43 27C44 32 44 36 43.5 40Z" fill="#ea4335" />
            <path d="M43 27C40.5 21.5 37 19 32.5 18.5C36.5 22 38.5 30 38.5 40H43.5C44 36 44 32 43 27Z" fill="#c5221f" />
            <g fill="#fff" stroke="#c9d3e0" strokeWidth="1.3">
                <circle className="pompom" cx="54.5" cy="42" r="6.5" />
                <path d="M1.5 42C1 37 4 34.5 8 34.8C18 32 30 32 40 34.8C44 34.5 47 37 46.5 42C46 47 43 48.8 39 48C29 45.8 19 45.8 9 48C5 48.8 2 47 1.5 42Z" />
            </g>
        </Hat>
    );
}
