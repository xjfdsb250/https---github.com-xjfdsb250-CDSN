import { BOARD_NOTIFICATION_BADGE_CHANGE_EVENT, NOTIFICATION_STREAM_EVENTS } from "@/constants";
import useNotificationStreamEvent, { resolveNotificationStreamCount } from "@/hooks/useNotificationStreamEvent";
import { useCallback, useEffect, useState } from "react";

type BoardNotificationBadgeChangeDetail = {
    count?: number;
};

const getNumberValue = (value: unknown) => {
    if (typeof value === "number" && Number.isFinite(value)) {
        return value;
    }

    if (typeof value === "string" && value.trim()) {
        const parsedValue = Number(value);
        return Number.isFinite(parsedValue) ? parsedValue : undefined;
    }

    return undefined;
};

const resolveBadgeChange = (event: Event) => {
    if (!(event instanceof CustomEvent)) {
        return {};
    }

    return (event.detail ?? {}) as BoardNotificationBadgeChangeDetail;
};

let boardNotificationCountSnapshot = 0;

const updateBoardNotificationCountSnapshot = (count: number) => {
    boardNotificationCountSnapshot = Math.max(0, count);
    return boardNotificationCountSnapshot;
};

function useBoardNotificationBadgeCount() {
    const [boardNotificationCount, setBoardNotificationCount] = useState(boardNotificationCountSnapshot);

    const handleBoardUnreadCount = useCallback((event: MessageEvent<string>) => {
        const nextCount = resolveNotificationStreamCount(event);

        if (nextCount === undefined) {
            return;
        }

        setBoardNotificationCount(updateBoardNotificationCountSnapshot(nextCount));
    }, []);

    useNotificationStreamEvent(NOTIFICATION_STREAM_EVENTS.BOARD_UNREAD_COUNT, handleBoardUnreadCount);

    useEffect(() => {
        const handleBadgeChange = (event: Event) => {
            const { count } = resolveBadgeChange(event);
            const nextCount = getNumberValue(count);

            if (nextCount === undefined) {
                return;
            }

            setBoardNotificationCount(updateBoardNotificationCountSnapshot(nextCount));
        };

        window.addEventListener(BOARD_NOTIFICATION_BADGE_CHANGE_EVENT, handleBadgeChange);

        return () => {
            window.removeEventListener(BOARD_NOTIFICATION_BADGE_CHANGE_EVENT, handleBadgeChange);
        };
    }, []);

    return {
        boardNotificationCount,
    };
}

export default useBoardNotificationBadgeCount;
