export type NotificationType =
    | "FOLLOW"
    | "FOLLOW_BACK"
    | "FRIEND_CONFIRMED"
    | "BOARD_MESSAGE"
    | "BOARD_REPLY"
    | "ARTICLE_COMMENT"
    | "ARTICLE_COMMENT_REPLY"
    | "ARTICLE_LIKE";

export type NotificationRecordData = {
    notificationId: number;
    type: NotificationType;
    content: string;
    isRead: boolean;
    actorId: number;
    actorUsername: string;
    actorNickname: string | null;
    actorAvatar: string;
    targetUserId: number | null;
    targetArticleId?: number | null;
    articleId?: number | null;
    createdAt: string;
    readAt: string | null;
};

export type NotificationPageData = {
    records: NotificationRecordData[];
    total: number;
    page: number;
    size: number;
    hasNext: boolean;
};

export type NotificationRecord = {
    notificationId: number;
    type: NotificationType;
    typeLabel: string;
    content: string;
    isRead: boolean;
    actorId: number;
    actorName: string;
    actorAvatar: string;
    targetUserId: number | null;
    targetArticleId?: number;
    createdAt: string;
    readAt: string;
};

export type NotificationPageState = {
    items: NotificationRecord[];
    total: number;
    page: number;
    size: number;
    hasNext: boolean;
    loading: boolean;
    loaded: boolean;
};
