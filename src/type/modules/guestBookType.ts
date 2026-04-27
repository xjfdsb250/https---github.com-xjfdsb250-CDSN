export type BoardMessageData = {
    messageId: number;
    boardOwnerId: number;
    authorId: number;
    authorUsername: string;
    authorNickname: string | null;
    authorAvatar: string;
    parentId: number | null;
    rootId: number | null;
    content: string;
    pinned: boolean;
    replyCount: number;
    likeCount: number;
    likedByMe: boolean;
    createdAt: string;
    updatedAt: string;
};

export type BoardMessagePageData = {
    records: BoardMessageData[];
    count: number;
    page: number;
    size: number;
    hasNext: boolean;
};

export type GuestBookMessageItem = {
    messageId: number;
    boardOwnerId: number;
    authorId: number;
    authorName: string;
    authorAvatar: string;
    parentId: number | null;
    rootId: number | null;
    content: string;
    pinned: boolean;
    createdAt: string;
    createdAtTimestamp: number;
    updatedAt: string;
    replyCount: number;
    likeCount: number;
    likedByMe: boolean;
};

export type GuestBookReplyItem = {
    messageId: number;
    boardOwnerId: number;
    authorId: number;
    authorName: string;
    replyToName?: string;
    authorAvatar: string;
    parentId: number | null;
    rootId: number | null;
    content: string;
    pinned: boolean;
    createdAt: string;
    createdAtTimestamp: number;
    updatedAt: string;
    likeCount: number;
    likedByMe: boolean;
};

export type GuestBookPageResult<T> = {
    items: T[];
    page: number;
    size: number;
    total: number;
    totalPages: number;
};

export type PublishGuestBookMessageRequest = {
    boardOwnerId: number;
    parentId?: number | null;
    content: string;
};
