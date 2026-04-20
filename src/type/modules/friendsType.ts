export type FriendTabKey = "friends" | "requests";

export type FriendRecord = {
    id: number;
    nickname: string;
    username: string;
    summary: string;
    avatar: string;
    notificationId?: number;
    iFollow: boolean;
    followsMe: boolean;
    isFriend: boolean;
};

export type FriendsSocialUserRecord = {
    userId?: number;
    username?: string;
    nickname?: string;
    avatar?: string;
    iFollow?: boolean;
    followsMe?: boolean;
    isFriend?: boolean;
};

export type FriendRequestItemData = FriendsSocialUserRecord & {
    notificationId?: number;
};

export type FriendsPageData = {
    records?: FriendsSocialUserRecord[];
    total?: number;
    page?: number;
    size?: number;
    hasNext?: boolean;
};

export type FriendRequestSummaryData = {
    records?: FriendRequestItemData[];
    count?: number;
    page?: number;
    size?: number;
    hasNext?: boolean;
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
