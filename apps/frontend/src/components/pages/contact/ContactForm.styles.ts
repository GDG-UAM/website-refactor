import styled from "styled-components";

export const Right = styled.div`
    background: var(--color-white);
    border-radius: var(--radius-lg);
    padding: 18px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
    overflow: hidden;
    position: relative;
`;

export const FormTitle = styled.h2`
    font-size: 1.2rem;
    margin: 0 0 12px 0;
`;

export const Toggle = styled.div`
    display: flex;
    justify-content: flex-end;
    margin-bottom: 8px;
    gap: 8px;
`;

export const StyledForm = styled.form`
    display: grid;
    gap: 12px;
`;
