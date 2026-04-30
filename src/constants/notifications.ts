export const NOTIFICATION_STREAM_EVENTS = {
    CREATED: "notification.created",
    UNREAD_COUNT: "notification.unread-count",
    FRIEND_REQUEST_CREATED: "notification.friend-request.created",
    FRIEND_REQUEST_UNREAD_COUNT: "notification.friend-request.unread-count",
    BOARD_MESSAGE_CREATED: "notification.board-message.created",
    BOARD_REPLY_CREATED: "notification.board-reply.created",
    BOARD_UNREAD_COUNT: "notification.board.unread-count",
    ARTICLE_COMMENT_CREATED: "notification.article-comment.created",
    ARTICLE_COMMENT_REPLY_CREATED: "notification.article-comment-reply.created",
    ARTICLE_LIKE_CREATED: "notification.article-like.created",
} as const;

export const NOTIFICATION_BADGE_CHANGE_EVENT = "notification-badge-change";

export const BOARD_NOTIFICATION_BADGE_CHANGE_EVENT = "board-notification-badge-change";

export const NOTIFICATION_BADGE_OVERFLOW_COUNT = 10;

export const NOTIFICATION_TEXT = {
    sectionTag: "我的通知",
    title: "我的通知",
    description: "在这里查看所有与你有关的通知",
    emptyDescription: "暂无通知",
    loadFailed: "通知列表加载失败，请稍后再试",
    readAllFailed: "通知已加载，但批量标记已读失败",
    unreadTag: "未读",
    readTag: "已读",
    readAllButton: "全部已读",
    deleteAllButton: "全部删除",
    processButton: "去处理",
    deleteButton: "删除",
    processFailed: "通知处理失败，请稍后再试",
    deleteFailed: "通知删除失败，请稍后再试",
    readAllActionFailed: "批量标记通知已读失败，请稍后再试",
    deleteAllActionFailed: "批量删除通知失败，请稍后再试",
    processUnavailable: "当前通知缺少目标信息，暂时无法处理",
    actorFallback: "系统通知",
    pageSize: 10,
    typeLabels: {
        FOLLOW: "关注",
        FOLLOW_BACK: "回关",
        FRIEND_CONFIRMED: "好友",
        BOARD_MESSAGE: "留言",
        BOARD_REPLY: "回复",
        ARTICLE_COMMENT: "文章评论",
        ARTICLE_COMMENT_REPLY: "评论回复",
        ARTICLE_LIKE: "文章点赞",
    },
} as const;
