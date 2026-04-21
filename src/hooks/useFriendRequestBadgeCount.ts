import { FRIEND_REQUEST_BADGE_CHANGE_EVENT, NOTIFICATION_STREAM_EVENTS } from "@/constants";
import useNotificationStreamEvent, { resolveNotificationStreamCount } from "@/hooks/useNotificationStreamEvent";
import { useUserInfo } from "@/utils";
import { useCallback, useEffect, useState } from "react";

type FriendRequestBadgeChangeDetail = {
    delta?: number;
    count?: number;
};

type FriendRequestBadgeState = {
    userId?: number;
    count: number;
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

    return (event.detail ?? {}) as FriendRequestBadgeChangeDetail;
};

function useFriendRequestBadgeCount() {
    const { userId } = useUserInfo();
    const [badgeState, setBadgeState] = useState<FriendRequestBadgeState>({
        count: 0,
    });
    const currentUserId = getNumberValue(userId);

    const handleUnreadCount = useCallback((event: MessageEvent<string>) => {
        const nextCount = resolveNotificationStreamCount(event);

        if (nextCount === undefined) {
            return;
        }

        setBadgeState({
            userId: currentUserId,
            count: Math.max(0, nextCount),
        });
    }, [currentUserId]);

    useNotificationStreamEvent(NOTIFICATION_STREAM_EVENTS.FRIEND_REQUEST_UNREAD_COUNT, handleUnreadCount);

    useEffect(() => {
        const handleBadgeChange = (event: Event) => {
            const { count, delta } = resolveBadgeChange(event);
            const nextCount = getNumberValue(count);
            const nextDelta = getNumberValue(delta);

            if (nextCount !== undefined) {
                setBadgeState((currentState) => ({
                    ...currentState,
                    count: Math.max(0, nextCount),
                }));
                return;
            }

            if (nextDelta !== undefined) {
                setBadgeState((currentState) => ({
                    ...currentState,
                    count: Math.max(0, currentState.count + nextDelta),
                }));
            }
        };

        window.addEventListener(FRIEND_REQUEST_BADGE_CHANGE_EVENT, handleBadgeChange);

        return () => {
            window.removeEventListener(FRIEND_REQUEST_BADGE_CHANGE_EVENT, handleBadgeChange);
        };
    }, []);

    const friendRequestCount = badgeState.userId === currentUserId ? badgeState.count : 0;

    return {
        friendRequestCount,
    };
}

export default useFriendRequestBadgeCount;
