import {
    deleteAllNotificationsApi,
    deleteNotificationApi,
    getNotificationsByPageApi,
    setReadAllNotificationsApi,
    setReadNotificationApi,
} from "@/apis";
import {
    API_BASE_URL,
    NOTIFICATION_BADGE_CHANGE_EVENT,
    NOTIFICATION_STREAM_EVENTS,
    NOTIFICATION_TEXT,
} from "@/constants";
import type {
    ApiResponse,
    NotificationPageData,
    NotificationPageState,
    NotificationRecord,
    NotificationRecordData,
} from "@/type";
import useNotificationStreamEvent from "@/hooks/useNotificationStreamEvent";
import { formatDateTime, useUserInfo } from "@/utils";
import { message } from "antd";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const DEFAULT_PAGE = 1;

const createInitialPageState = (): NotificationPageState => ({
    items: [],
    total: 0,
    page: DEFAULT_PAGE,
    size: NOTIFICATION_TEXT.pageSize,
    hasNext: false,
    loading: false,
    loaded: false,
});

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

const getStringValue = (value: unknown) => {
    if (typeof value === "string") {
        return value;
    }

    if (typeof value === "number") {
        return String(value);
    }

    return "";
};

const getBooleanValue = (value: unknown) => {
    if (typeof value === "boolean") {
        return value;
    }

    if (typeof value === "number") {
        return value !== 0;
    }

    if (typeof value === "string") {
        return value === "true" || value === "1";
    }

    return false;
};

const normalizePageNumber = (value: unknown) => {
    const page = getNumberValue(value);

    if (page === undefined) {
        return DEFAULT_PAGE;
    }

    return page >= 0 ? page + 1 : DEFAULT_PAGE;
};

const normalizeAvatar = (value: unknown) => {
    const rawAvatar = getStringValue(value);

    if (!rawAvatar) {
        return "";
    }

    if (rawAvatar.startsWith("http") || rawAvatar.startsWith("blob:")) {
        return rawAvatar;
    }

    return `${API_BASE_URL}${rawAvatar}`;
};

const formatDisplayDateTime = (value: unknown) => {
    if (value instanceof Date) {
        return formatDateTime(value);
    }

    const rawValue = getStringValue(value);
    if (!rawValue) {
        return "";
    }

    const parsedDate = new Date(rawValue);
    if (Number.isNaN(parsedDate.getTime())) {
        return rawValue.replace("T", " ").slice(0, 16);
    }

    return formatDateTime(parsedDate);
};

const resolveTypeLabel = (type: string) => {
    const labels = NOTIFICATION_TEXT.typeLabels as Record<string, string>;
    return labels[type] || type;
};

const normalizeNotificationRecord = (record: NotificationRecordData): NotificationRecord | null => {
    const id = getNumberValue(record.notificationId);

    if (!id) {
        return null;
    }

    const type = getStringValue(record.type);
    const actorName = getStringValue(record.actorNickname)
        || getStringValue(record.actorUsername)
        || NOTIFICATION_TEXT.actorFallback;

    return {
        id,
        type,
        typeLabel: resolveTypeLabel(type),
        content: getStringValue(record.content),
        isRead: getBooleanValue(record.isRead),
        actorId: getNumberValue(record.actorId),
        actorName,
        actorAvatar: normalizeAvatar(record.actorAvatar),
        targetUserId: getNumberValue(record.targetUserId),
        createdAt: formatDisplayDateTime(record.createdAt),
        readAt: formatDisplayDateTime(record.readAt),
    };
};

const normalizeNotificationsPageState = (
    responseData: NotificationPageData | undefined,
    fallbackSize: number,
): NotificationPageState => {
    const items = (responseData?.records ?? [])
        .map(normalizeNotificationRecord)
        .filter((item): item is NotificationRecord => item !== null);

    return {
        items,
        total: getNumberValue(responseData?.total) ?? 0,
        page: normalizePageNumber(responseData?.page),
        size: getNumberValue(responseData?.size) ?? fallbackSize,
        hasNext: getBooleanValue(responseData?.hasNext),
        loading: false,
        loaded: true,
    };
};

const emitNotificationBadgeDelta = (delta: number) => {
    window.dispatchEvent(new CustomEvent(NOTIFICATION_BADGE_CHANGE_EVENT, {
        detail: {
            delta,
        },
    }));
};

const isFollowNotification = (type: string) => {
    return type === "FOLLOW";
};

const isBoardNotification = (type: string) => {
    return type.startsWith("BOARD");
};

function useNotifications() {
    const navigate = useNavigate();
    const { userId } = useUserInfo();
    const [pageState, setPageState] = useState<NotificationPageState>(createInitialPageState);
    const [processLoadingMap, setProcessLoadingMap] = useState<Record<number, boolean>>({});
    const [deleteLoadingMap, setDeleteLoadingMap] = useState<Record<number, boolean>>({});
    const [allReadLoading, setAllReadLoading] = useState(false);
    const [deleteAllLoading, setDeleteAllLoading] = useState(false);
    const requestIdRef = useRef(0);
    const pageStateRef = useRef(pageState);

    pageStateRef.current = pageState;

    const loadNotifications = useCallback(async (page: number, size: number) => {
        const requestId = requestIdRef.current + 1;
        requestIdRef.current = requestId;

        if (!userId) {
            setPageState(createInitialPageState());
            return;
        }

        setPageState((currentState) => ({
            ...currentState,
            page,
            size,
            loading: true,
        }));

        try {
            const response = await getNotificationsByPageApi(page - 1, size) as ApiResponse<NotificationPageData>;

            if (requestIdRef.current !== requestId) {
                return;
            }

            if (response?.code !== 200) {
                throw new Error(response?.message || NOTIFICATION_TEXT.loadFailed);
            }

            const nextPageState = normalizeNotificationsPageState(response.data, size);
            setPageState(nextPageState);

        } catch (error) {
            if (requestIdRef.current !== requestId) {
                return;
            }

            setPageState((currentState) => ({
                ...currentState,
                loading: false,
                loaded: true,
            }));
            message.error(error instanceof Error ? error.message : NOTIFICATION_TEXT.loadFailed);
        }
    }, [userId]);

    const handleNotificationCreated = useCallback(() => {
        if (!pageStateRef.current.loaded) {
            return;
        }

        const { page, size } = pageStateRef.current;
        void loadNotifications(page, size);
    }, [loadNotifications]);

    useNotificationStreamEvent(NOTIFICATION_STREAM_EVENTS.CREATED, handleNotificationCreated);

    useEffect(() => {
        setPageState(createInitialPageState());
    }, [userId]);

    useEffect(() => {
        void loadNotifications(pageState.page, pageState.size);
    }, [loadNotifications, pageState.page, pageState.size]);

    const handlePageChange = (page: number, size: number) => {
        setPageState((currentState) => ({
            ...currentState,
            page,
            size,
        }));
    };

    const markNotificationRead = useCallback(async (notification: NotificationRecord) => {
        const response = await setReadNotificationApi(notification.id) as ApiResponse<unknown>;

        if (response?.code !== 200) {
            throw new Error(response?.message || NOTIFICATION_TEXT.processFailed);
        }

        if (!notification.isRead) {
            emitNotificationBadgeDelta(-1);
        }

        setPageState((currentState) => ({
            ...currentState,
            items: currentState.items.map((item) => {
                if (item.id !== notification.id) {
                    return item;
                }

                return {
                    ...item,
                    isRead: true,
                };
            }),
        }));
    }, []);

    const handleProcessNotification = useCallback(async (payload: NotificationRecord) => {
        const notificationId = payload.id;
        const isRead = payload.isRead;
        const notificationType = payload.type;
        const notification = pageStateRef.current.items.find((item) => item.id === notificationId);

        if (!notification || processLoadingMap[notificationId]) {
            return;
        }

        setProcessLoadingMap((currentMap) => ({
            ...currentMap,
            [notificationId]: true,
        }));

        try {
            if (!isRead && notificationType != "FOLLOW") {
                await markNotificationRead(notification);
            }

            if (isFollowNotification(notificationType)) {
                navigate("/friends");
                return;
            }

            if (isBoardNotification(notificationType)) {
                if (!notification.targetUserId) {
                    message.error(NOTIFICATION_TEXT.processUnavailable);
                    return;
                }

                navigate(`/user/guestbook/${notification.targetUserId}`);
            }
        } catch (error) {
            message.error(error instanceof Error ? error.message : NOTIFICATION_TEXT.processFailed);
        } finally {
            setProcessLoadingMap((currentMap) => {
                const nextMap = { ...currentMap };
                delete nextMap[notificationId];
                return nextMap;
            });
        }
    }, [markNotificationRead, navigate, processLoadingMap]);

    const handleDeleteNotification = useCallback(async (notificationId: number) => {
        const notification = pageStateRef.current.items.find((item) => item.id === notificationId);

        if (!notification || deleteLoadingMap[notificationId]) {
            return;
        }

        setDeleteLoadingMap((currentMap) => ({
            ...currentMap,
            [notificationId]: true,
        }));

        try {
            const response = await deleteNotificationApi(notificationId) as ApiResponse<unknown>;

            if (response?.code !== 200) {
                throw new Error(response?.message || NOTIFICATION_TEXT.deleteFailed);
            }

            if (!notification.isRead) {
                emitNotificationBadgeDelta(-1);
            }

            const { items, page, size } = pageStateRef.current;
            const nextPage = items.length === 1 && page > DEFAULT_PAGE ? page - 1 : page;

            if (nextPage !== page) {
                setPageState((currentState) => ({
                    ...currentState,
                    page: nextPage,
                }));
            } else {
                void loadNotifications(nextPage, size);
            }
        } catch (error) {
            message.error(error instanceof Error ? error.message : NOTIFICATION_TEXT.deleteFailed);
        } finally {
            setDeleteLoadingMap((currentMap) => {
                const nextMap = { ...currentMap };
                delete nextMap[notificationId];
                return nextMap;
            });
        }
    }, [deleteLoadingMap, loadNotifications]);

    const handleAllNotificationsRead = useCallback(async () => {
        if (!pageStateRef.current.items.length || allReadLoading) {
            return;
        }

        setAllReadLoading(true);

        try {
            const response = await setReadAllNotificationsApi() as ApiResponse<unknown>;

            if (response?.code !== 200) {
                throw new Error(response?.message || NOTIFICATION_TEXT.readAllActionFailed);
            }

            setPageState((currentState) => ({
                ...currentState,
                items: currentState.items.map((item) => ({
                    ...item,
                    isRead: true,
                })),
            }));
            emitNotificationBadgeDelta(-pageStateRef.current.items.filter((item) => !item.isRead).length);
        } catch (error) {
            message.error(error instanceof Error ? error.message : NOTIFICATION_TEXT.readAllActionFailed);
        } finally {
            setAllReadLoading(false);
        }
    }, [allReadLoading]);

    const handleDeleteAllNotifications = useCallback(async () => {
        if (!pageStateRef.current.items.length || deleteAllLoading) {
            return;
        }

        setDeleteAllLoading(true);

        try {
            const response = await deleteAllNotificationsApi() as ApiResponse<unknown>;

            if (response?.code !== 200) {
                throw new Error(response?.message || NOTIFICATION_TEXT.deleteAllActionFailed);
            }

            setPageState((currentState) => ({
                ...currentState,
                items: [],
                total: 0,
                page: DEFAULT_PAGE,
                hasNext: false,
                loading: false,
                loaded: true,
            }));
            setProcessLoadingMap({});
            setDeleteLoadingMap({});
            emitNotificationBadgeDelta(-pageStateRef.current.items.filter((item) => !item.isRead).length);
        } catch (error) {
            message.error(error instanceof Error ? error.message : NOTIFICATION_TEXT.deleteAllActionFailed);
        } finally {
            setDeleteAllLoading(false);
        }
    }, [deleteAllLoading]);

    return {
        text: NOTIFICATION_TEXT,
        notifications: pageState.items,
        loading: pageState.loading,
        loaded: pageState.loaded,
        page: pageState.page,
        pageSize: pageState.size,
        total: pageState.total,
        allReadLoading,
        deleteAllLoading,
        processLoadingMap,
        deleteLoadingMap,
        handlePageChange,
        handleProcessNotification,
        handleDeleteNotification,
        handleAllNotificationsRead,
        handleDeleteAllNotifications
    };
}

export default useNotifications;
