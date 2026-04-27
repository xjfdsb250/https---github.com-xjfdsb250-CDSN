export type NotificationType =
    | "FOLLOW"
    | "FOLLOW_BACK"
    | "FRIEND_CONFIRMED"
    | "BOARD_MESSAGE"
    | "BOARD_REPLY"
    | string;

export type NotificationRecordData = {
    notificationId?: number | string;
    type?: NotificationType;
    content?: string;
    isRead?: boolean | number | string;
    actorId?: number | string;
    actorUsername?: string;
    actorNickname?: string;
    actorAvatar?: string;
    targetUserId?: number | string;
    createdAt?: string;
    readAt?: string;
};

export type NotificationPageData = {
    records?: NotificationRecordData[];
    total?: number | string;
    page?: number | string;
    size?: number | string;
    hasNext?: boolean | number | string;
};

export type NotificationRecord = {
    id: number;
    type: NotificationType;
    typeLabel: string;
    content: string;
    isRead: boolean;
    actorId?: number;
    actorName: string;
    actorAvatar: string;
    targetUserId?: number;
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
