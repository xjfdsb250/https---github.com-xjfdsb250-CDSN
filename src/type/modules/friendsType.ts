export type FriendTabKey = "friends" | "requests";

export type FriendRecord = {
    id: string;
    nickname: string;
    username: string;
    summary?: string;
    avatar?: string;
};
