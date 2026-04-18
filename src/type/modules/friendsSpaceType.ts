import type { userInfoType } from "./userInfoType";

export type FriendsSpaceRelation = {
    iFollow?: boolean;
    followsMe?: boolean;
    isFriend?: boolean;
};

export type FriendsSpaceSearchRecord = FriendsSpaceRelation & {
    user?: userInfoType;
};

export type FriendsSpaceSearchPageData = {
    records?: FriendsSpaceSearchRecord[];
    total?: number;
    page?: number;
    size?: number;
    hasNext?: boolean;
};

export type FriendsSpaceActionType = "follow" | "followBack" | "followed" | "mutual";

export type FriendsSpaceUserItem = {
    userId: number;
    username: string;
    nickname: string;
    avatar: string;
    originalCount: number;
    fansCount: number;
    followCount: number;
    iFollow: boolean;
    followsMe: boolean;
    isFriend: boolean;
};
