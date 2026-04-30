import { request } from "@/utils/modules/request";
import { API_BASE_URL } from "@/constants";
import type { NotificationType } from "@/type";

export function setReadNotificationApi(notificationId: number) {
    return request({
        method: "post",
        url: `/notifications/${notificationId}/read`
    });
}

export function setReadAllNotificationsApi(type?: NotificationType) {
    return request({
        method: "post",
        url: `/notifications/read-all`,
        params: {
            type
        }
    });
}

export function getNotificationsByPageApi(page: number, size: number, type?: NotificationType) {
    return request({
        method: "get",
        url: `/notifications`,
        params: {
            page,
            size,
            type
        }
    });
}

export function deleteNotificationApi(notificationId: number) {
    return request({
        method: "delete",
        url: `/notifications/${notificationId}`
    });
}

export function deleteAllNotificationsApi(type?: NotificationType) {
    return request({
        method: "delete",
        url: `/notifications`,
        params: {
            type
        }
    });
}

export function getUnreadNotificationsCountApi(type?: NotificationType) {
    return request({
        method: "get",
        url: `/notifications/unread-count`,
        params: {
            type
        }
    });
}

export function getNotificationsStreamingApi(token: string) {
    const eventSource = new EventSource(`${API_BASE_URL}/notifications/stream?token=${encodeURIComponent(token)}`);
    return eventSource;
}

export function closeNotificationsStreamingApi(eventSource: EventSource) {
    eventSource.close();
}

export function getFriendsRequestsApi(page: number, size: number) {
    return request({
        method: "get",
        url: `/notifications/friend-requests`,
        params: {
            page,
            size
        }
    });
}

export function readAllBoardsByIdApi(boardId: number) {
    return request({
        method: "post",
        url: `/notifications/boards/${boardId}/read-all`
    });
}
