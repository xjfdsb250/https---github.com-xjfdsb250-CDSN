import { closeNotificationsStreamingApi, getNotificationsStreamingApi } from "@/apis";
import { NOTIFICATION_STREAM_EVENTS } from "@/constants";
import type { NotificationStreamPayload } from "@/type";
import { _getToken, useUserInfo } from "@/utils";
import { useEffect } from "react";

const NOTIFICATION_STREAM_EVENT_NAMES = Object.values(NOTIFICATION_STREAM_EVENTS);

type NotificationStreamEventName = typeof NOTIFICATION_STREAM_EVENT_NAMES[number];
type NotificationStreamListener = (event: MessageEvent<string>) => void;

const notificationStreamTarget = new EventTarget();
let notificationStreamSource: EventSource | null = null;
let notificationStreamToken = "";
let notificationStreamSubscriberCount = 0;
let notificationStreamListenerRemovers: Array<() => void> = [];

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

const parseJsonPayload = (rawValue: string): NotificationStreamPayload | number | undefined => {
    const directNumber = getNumberValue(rawValue);

    if (directNumber !== undefined) {
        return directNumber;
    }

    try {
        return JSON.parse(rawValue) as NotificationStreamPayload;
    } catch {
        return undefined;
    }
};

const closeCurrentNotificationStream = () => {
    notificationStreamListenerRemovers.forEach((removeListener) => removeListener());
    notificationStreamListenerRemovers = [];

    if (notificationStreamSource) {
        closeNotificationsStreamingApi(notificationStreamSource);
    }

    notificationStreamSource = null;
    notificationStreamToken = "";
};

const ensureNotificationStream = (token: string) => {
    if (notificationStreamSource && notificationStreamToken === token) {
        return;
    }

    closeCurrentNotificationStream();

    const currentSource = getNotificationsStreamingApi(token);
    notificationStreamSource = currentSource;
    notificationStreamToken = token;
    notificationStreamListenerRemovers = NOTIFICATION_STREAM_EVENT_NAMES.map((eventName) => {
        const handleStreamEvent = (event: Event) => {
            notificationStreamTarget.dispatchEvent(new CustomEvent(eventName, {
                detail: event,
            }));
        };

        currentSource.addEventListener(eventName, handleStreamEvent);

        return () => currentSource.removeEventListener(eventName, handleStreamEvent);
    });
};

export const resolveNotificationStreamCount = (event: MessageEvent<string>) => {
    const payload = parseJsonPayload(event.data);

    if (typeof payload === "number") {
        return payload;
    }

    if (!payload) {
        return undefined;
    }

    const dataValue = payload.data;

    if (typeof dataValue === "number") {
        return dataValue;
    }

    return getNumberValue(payload.count)
        ?? getNumberValue(payload.unreadCount)
        ?? getNumberValue(payload.friendRequestCount)
        ?? getNumberValue(dataValue?.count)
        ?? getNumberValue(dataValue?.unreadCount)
        ?? getNumberValue(dataValue?.friendRequestCount);
};

function useNotificationStreamEvent(
    eventName: NotificationStreamEventName,
    listener: NotificationStreamListener,
) {
    const { userId } = useUserInfo();
    const currentUserId = getNumberValue(userId);

    useEffect(() => {
        const token = _getToken();

        if (!currentUserId || !token) {
            return;
        }

        notificationStreamSubscriberCount += 1;
        ensureNotificationStream(token);

        const handleTargetEvent = (event: Event) => {
            if (!(event instanceof CustomEvent)) {
                return;
            }

            listener(event.detail as MessageEvent<string>);
        };

        notificationStreamTarget.addEventListener(eventName, handleTargetEvent);

        return () => {
            notificationStreamTarget.removeEventListener(eventName, handleTargetEvent);
            notificationStreamSubscriberCount = Math.max(0, notificationStreamSubscriberCount - 1);

            if (notificationStreamSubscriberCount === 0) {
                closeCurrentNotificationStream();
            }
        };
    }, [currentUserId, eventName, listener]);
}

export default useNotificationStreamEvent;
