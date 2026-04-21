export type NotificationType = "FOLLOW" | "FOLLOW_BACK" | "FRIEND_CONFIRMED" | "BOARD_MESSAGE" | "BOARD_REPLY";

export type NotificationStreamPayload = {
    count?: number;
    unreadCount?: number;
    friendRequestCount?: number;
    data?: number | {
        count?: number;
        unreadCount?: number;
        friendRequestCount?: number;
    };
};
