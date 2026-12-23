"use client";

import styled, { keyframes } from "styled-components";

const reveal = keyframes`
    from {
        transform: translateY(20px);
        opacity: 0;
    }
`;

/** Content that fades in. In CSS, so that it doesn't wait for the JavaScript to show what is already in the page. */
const PageReveal = styled.div`
    animation: ${reveal} 0.6s ease-out backwards;
`;

export default PageReveal;
