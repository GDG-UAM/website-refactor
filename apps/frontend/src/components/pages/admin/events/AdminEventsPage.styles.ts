import styled from "styled-components";

export const EventImage = styled.img`
    width: 60px;
    height: 40px;
    object-fit: cover;
    border-radius: var(--radius-sm);
`;

export const EventDate = styled.div`
    font-size: 1rem;
    color: #666;
`;

export const EventLocation = styled.div`
    font-size: 1rem;
    color: #666;
    display: flex;
    align-items: center;
    gap: 4px;
`;
