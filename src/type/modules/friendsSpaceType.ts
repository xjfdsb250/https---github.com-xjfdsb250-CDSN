import type { SocialRelationData } from "./friendsType";
import type { UserInfoPageData, UserSearchRecordData } from "./userInfoType";

export type FriendsSpaceRelation = SocialRelationData;

export type FriendsSpaceSearchRecord = UserSearchRecordData;

export type FriendsSpaceSearchPageData = UserInfoPageData;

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
