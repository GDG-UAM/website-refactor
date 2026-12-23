"use client";

import { useRouter } from "next/navigation";
import styled from "styled-components";
import { ReloadButton } from "#/components/Buttons";
import * as m from "#/paraglide/messages";

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 24px;
    margin: 64px auto;
    padding: 0 16px;
    text-align: center;
    font-size: 1.25rem;
`;

/** What a page shows in place of something that couldn't be loaded. Trying again loads the page's data, unless onRetry is given. */
export default function LoadError({ onRetry }: { onRetry?: () => void }) {
    const router = useRouter();
    return (
        <Wrapper role="alert">
            {m["loading.error"]()}
            <ReloadButton onClick={onRetry ?? (() => router.refresh())}>{m["buttons.reload"]()}</ReloadButton>
        </Wrapper>
    );
}
