export const FRIENDS_TEXT = {
    title: "我的好友",
    subtitle: "管理你的好友与待处理请求",
    searchPlaceholder: "搜索当前页的好友昵称 / 用户名",
    searchButton: "搜索",
    searchHint: "支持当前页昵称和用户名模糊搜索",
    friendCountLabel: "好友",
    requestCountLabel: "待处理请求",
    friendsTab: "好友列表",
    requestsTab: "好友请求",
    emptyFriends: "还没有好友，快去添加吧！",
    emptyRequests: "暂无待处理的好友请求",
    emptySearchFriends: "当前页没有匹配的好友",
    emptySearchRequests: "当前页没有匹配的好友请求",
    friendsLoadFailed: "好友列表加载失败，请稍后再试",
    requestsLoadFailed: "好友请求加载失败，请稍后再试",
    emptySummary: "这个好友还没有留下介绍。",
    friendSummary: "你们已经是好友啦！",
    requestSummary: "对方关注了你。",
    followedSummary: "你已关注对方，等待对方回关。",
    friendTag: "好友",
    requestTag: "待处理",
    viewUserButton: "查看主页",
    acceptRequestLabel: "回关成为好友",
    rejectRequestLabel: "拒绝该好友请求",
    requestAcceptSuccess: "已回关，对方已成为你的好友",
    requestAcceptFailed: "处理好友请求失败，请稍后再试",
    requestRejectSuccess: "已拒绝该好友请求",
    requestRejectFailed: "拒绝好友请求失败，请稍后再试",
    requestReadFailed: "标记好友请求已读失败，请稍后再试",
    requestActionUnavailable: "当前请求缺少通知标识，暂时无法处理",
    pageSize: 12,
} as const;

export const FRIEND_REQUEST_BADGE_OVERFLOW_COUNT = 10;

export const FRIEND_REQUEST_BADGE_CHANGE_EVENT = "friend-request-badge-change";

export const FRIEND_REQUEST_STREAM_REFRESH_DELAY = 120;
