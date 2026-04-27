export type SocialRelationData = {
    targetUserId: number;
    iFollow: boolean;
    followsMe: boolean;
    isFriend: boolean;
};

export type SocialUserData = {
    userId: number;
    username: string;
    nickname: string | null;
    avatar: string;
    iFollow: boolean;
    followsMe: boolean;
    isFriend: boolean;
};

export type SocialUserPageData = {
    records: SocialUserData[];
    total: number;
    page: number;
    size: number;
    hasNext: boolean;
};

export type RelationCountsData = {
    userId: number;
    followCount: number;
    fansCount: number;
    friendCount: number;
};

export type FriendRequestItemData = {
    notificationId: number;
    userId: number;
    username: string;
    nickname: string | null;
    avatar: string;
    iFollow: boolean;
    followsMe: boolean;
    isFriend: boolean;
};

export type FriendRequestSummaryData = {
    records: FriendRequestItemData[];
    count: number;
    page: number;
    size: number;
    hasNext: boolean;
};

export type ReadAllNotificationsData = {
    updatedCount: number;
};

export type DeleteAllNotificationsData = {
    deletedCount: number;
};

export type FriendTabKey = "friends" | "requests";

export type FriendRecord = {
    userId: number;
    nickname: string;
    username: string;
    summary: string;
    avatar: string;
    notificationId?: number;
    iFollow: boolean;
    followsMe: boolean;
    isFriend: boolean;
};

export type FriendTabPageState = {
    items: FriendRecord[];
    total: number;
    page: number;
    size: number;
    hasNext: boolean;
    loading: boolean;
    loaded: boolean;
};
