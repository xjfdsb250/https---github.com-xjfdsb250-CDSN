export const NOTIFICATION_STREAM_EVENTS = {
    FRIEND_REQUEST_CREATED: "notification.friend-request.created",
    FRIEND_REQUEST_UNREAD_COUNT: "notification.friend-request.unread-count",
    BOARD_MESSAGE_CREATED: "notification.board-message.created",
    BOARD_REPLY_CREATED: "notification.board-reply.created",
    BOARD_UNREAD_COUNT: "notification.board.unread-count",
} as const;

export const BOARD_NOTIFICATION_BADGE_CHANGE_EVENT = "board-notification-badge-change";

export const NOTIFICATION_TEXT = {
    sectionTag: "我的通知",
    title: "我的通知",
    description: "在这里查看和管理你的通知",
}
