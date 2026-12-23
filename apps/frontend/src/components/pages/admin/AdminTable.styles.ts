import styled from "styled-components";
import { motion } from "framer-motion";

export const Wrapper = styled.div`
    display: grid;
    gap: 12px;
    padding: 12px;
    overflow-x: hidden;
`;

export const Card = styled.div`
    background: #ffffff;
    border: 1px solid #e5e7eb;
    border-radius: var(--radius-lg);
    overflow: hidden;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
`;

export const TableWrapper = styled.div`
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    /* Prevent horizontal scrollbars during animations */
    overflow-y: hidden;

    @media (width < 768px) {
        &::-webkit-scrollbar {
            height: 8px;
        }
        &::-webkit-scrollbar-track {
            background: #f1f1f1;
        }
        &::-webkit-scrollbar-thumb {
            background: #888;
            border-radius: var(--radius-full);
        }
    }
`;

export const Controls = styled.div`
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
    padding: 8px 0;

    @media (width < 900px) {
        & > .search-field {
            flex: 1 1 100%;
            margin-left: 0 !important;
        }
    }

    @media (width < 640px) {
        & > * {
            flex: 1 1 100%;
            width: 100%;
            min-width: 100% !important;
            margin-left: 0 !important;
        }
    }
`;

export const Table = styled.table`
    width: 100%;
    border-collapse: collapse;

    th,
    td {
        padding: 10px 6px;
        border-bottom: 1px solid #f3f4f6;
    }
    th {
        text-align: left;
        border-bottom-width: 2px;
        white-space: nowrap;
    }

    @media (width < 768px) {
        min-width: 700px;
        td {
            white-space: nowrap;
        }
    }
`;

export const Footer = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 4px 0;
    font-size: 0.875rem;
    color: #666;
`;

export const PaginationControls = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
`;

export const RowActions = styled.div`
    display: flex;
    gap: 6px;
    justify-content: flex-end;
    align-items: center;
`;

export const LoadingSpinner = styled.div`
    width: 36px;
    height: 36px;
    border: 4px solid var(--loading-border);
    border-top: 4px solid var(--loading-border-top);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto;

    @keyframes spin {
        0% {
            transform: rotate(0deg);
        }
        100% {
            transform: rotate(360deg);
        }
    }
`;
