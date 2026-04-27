import { NOTIFICATION_BADGE_CHANGE_EVENT, NOTIFICATION_STREAM_EVENTS } from "@/constants";
import useNotificationStreamEvent, { resolveNotificationStreamCount } from "@/hooks/useNotificationStreamEvent";
import { useCallback, useEffect, useState } from "react";

type NotificationBadgeChangeDetail = {
    count?: number;
    delta?: number;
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

    return (event.detail ?? {}) as NotificationBadgeChangeDetail;
};

let notificationUnreadCountSnapshot = 0;

const updateNotificationUnreadCountSnapshot = (count: number) => {
    notificationUnreadCountSnapshot = Math.max(0, count);
    return notificationUnreadCountSnapshot;
};

function useNotificationBadgeCount() {
    const [notificationUnreadCount, setNotificationUnreadCount] = useState(notificationUnreadCountSnapshot);

    const handleUnreadCount = useCallback((event: MessageEvent<string>) => {
        const nextCount = resolveNotificationStreamCount(event);

        if (nextCount === undefined) {
            return;
        }

        setNotificationUnreadCount(updateNotificationUnreadCountSnapshot(nextCount));
    }, []);

    useNotificationStreamEvent(NOTIFICATION_STREAM_EVENTS.UNREAD_COUNT, handleUnreadCount);

    useEffect(() => {
        const handleBadgeChange = (event: Event) => {
            const { count, delta } = resolveBadgeChange(event);
            const nextCount = getNumberValue(count);
            const nextDelta = getNumberValue(delta);

            if (nextCount !== undefined) {
                setNotificationUnreadCount(updateNotificationUnreadCountSnapshot(nextCount));
                return;
            }

            if (nextDelta !== undefined) {
                setNotificationUnreadCount((currentCount) => {
                    return updateNotificationUnreadCountSnapshot(currentCount + nextDelta);
                });
            }
        };

        window.addEventListener(NOTIFICATION_BADGE_CHANGE_EVENT, handleBadgeChange);

        return () => {
            window.removeEventListener(NOTIFICATION_BADGE_CHANGE_EVENT, handleBadgeChange);
        };
    }, []);

    return {
        notificationUnreadCount,
    };
}

export default useNotificationBadgeCount;
