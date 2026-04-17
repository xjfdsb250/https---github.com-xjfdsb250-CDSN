import type { FriendRecord } from "@/type";

export const FRIENDS_TEXT = {
    title: "我的好友",
    subtitle: "管理你的好友与待处理请求",
    searchPlaceholder: "搜索好友昵称 / 用户名 / ID",
    searchButton: "搜索",
    searchHint: "支持昵称、用户名和 ID 模糊搜索",
    friendCountLabel: "好友",
    requestCountLabel: "待处理请求",
    friendsTab: "好友列表",
    requestsTab: "好友请求",
    emptyFriends: "还没有好友，快去添加吧！",
    emptyRequests: "暂无待处理的好友请求",
    emptySummary: "这个好友还没有留下介绍。",
    pinLabel: "置顶",
} as const;

export const FRIENDS_MOCK_DATA: Record<"friends" | "requests", FriendRecord[]> = {
    friends: [],
    requests: [],
};
