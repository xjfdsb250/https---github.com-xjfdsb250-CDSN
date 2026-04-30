import {
    deleteAllNotificationsApi,
    deleteNotificationApi,
    getNotificationsByPageApi,
    setReadAllNotificationsApi,
    setReadNotificationApi,
} from "@/apis/notifications";
import {
    API_BASE_URL,
    NOTIFICATION_BADGE_CHANGE_EVENT,
    NOTIFICATION_STREAM_EVENTS,
    NOTIFICATION_TEXT,
} from "@/constants";
import type { ApiResponse, DeleteAllNotificationsData, NotificationPageData, NotificationPageState, NotificationRecord, NotificationRecordData, NotificationType, ReadAllNotificationsData } from "@/type";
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

const normalizePageNumber = (value: unknown) => {
    const page = getNumberValue(value);

    if (page === undefined) {
        return DEFAULT_PAGE;
    }

    return page >= 0 ? page + 1 : DEFAULT_PAGE;
};

const normalizeAvatar = (value: unknown) => {
    const rawAvatar = typeof value === "string" ? value : "";

    if (!rawAvatar) {
        return "";
    }

    if (rawAvatar.startsWith("http") || rawAvatar.startsWith("blob:")) {
        return rawAvatar;
    }

    return `${API_BASE_URL}${rawAvatar}`;
};

const resolveTargetArticleId = (record: NotificationRecordData) => {
    return getNumberValue(record.targetArticleId);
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

const getStringValue = (value: unknown) => {
    if (typeof value === "string") {
        return value;
    }

    if (typeof value === "number") {
        return String(value);
    }

    return "";
};

const resolveTypeLabel = (type: NotificationType) => {
    const labels = NOTIFICATION_TEXT.typeLabels as Record<string, string>;
    return labels[type] || type;
};

const normalizeNotificationRecord = (record: NotificationRecordData): NotificationRecord | null => {
    if (!record.notificationId) {
        return null;
    }

    const actorName = record.actorNickname
        || record.actorUsername
        || NOTIFICATION_TEXT.actorFallback;

    return {
        notificationId: record.notificationId,
        type: record.type,
        typeLabel: resolveTypeLabel(record.type),
        content: record.content,
        isRead: record.isRead,
        actorId: record.actorId,
        actorName,
        actorAvatar: normalizeAvatar(record.actorAvatar),
        targetUserId: record.targetUserId,
        targetArticleId: resolveTargetArticleId(record),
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
        total: responseData?.total ?? 0,
        page: normalizePageNumber(responseData?.page),
        size: responseData?.size ?? fallbackSize,
        hasNext: responseData?.hasNext ?? false,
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

const isFollowNotification = (type: NotificationType) => {
    return type === "FOLLOW";
};

const isBoardNotification = (type: NotificationType) => {
    return type.startsWith("BOARD");
};

const isArticleNotification = (type: NotificationType) => {
    return type.startsWith("ARTICLE");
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
        const response = await setReadNotificationApi(notification.notificationId) as ApiResponse<NotificationRecordData>;

        if (response?.code !== 200) {
            throw new Error(response?.message || NOTIFICATION_TEXT.processFailed);
        }

        if (!notification.isRead) {
            emitNotificationBadgeDelta(-1);
        }

        setPageState((currentState) => ({
            ...currentState,
            items: currentState.items.map((item) => {
                if (item.notificationId !== notification.notificationId) {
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
        const notificationId = payload.notificationId;
        const isRead = payload.isRead;
        const notificationType = payload.type;
        const notification = pageStateRef.current.items.find((item) => item.notificationId === notificationId);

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
                return;
            }

            if (isArticleNotification(notificationType)) {
                if (!notification.targetArticleId) {
                    message.error(NOTIFICATION_TEXT.processUnavailable);
                    return;
                }

                navigate(`/articles/${notification.targetArticleId}`);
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
        const notification = pageStateRef.current.items.find((item) => item.notificationId === notificationId);

        if (!notification || deleteLoadingMap[notificationId]) {
            return;
        }

        setDeleteLoadingMap((currentMap) => ({
            ...currentMap,
            [notificationId]: true,
        }));

        try {
            const response = await deleteNotificationApi(notificationId) as ApiResponse<null>;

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
            const response = await setReadAllNotificationsApi() as ApiResponse<ReadAllNotificationsData>;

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
            const response = await deleteAllNotificationsApi() as ApiResponse<DeleteAllNotificationsData>;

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
