export type GuestBookMessage = {
    id: number;
    boardOwnerId?: number;
    authorId?: number;
    authorName: string;
    authorAvatar: string;
    parentId?: number;
    rootId?: number;
    content: string;
    pinned: boolean;
    createdAt: string;
    createdAtTimestamp: number;
    updatedAt: string;
    replyCount: number;
    likeCount: number;
    likedByMe: boolean;
};

export type GuestBookReply = {
    id: number;
    boardOwnerId?: number;
    authorId?: number;
    authorName: string;
    replyToName?: string;
    authorAvatar: string;
    parentId?: number;
    rootId?: number;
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

export type publishGuestBookMessage = {
    boardOwnerId: number;
    parentId?: number;
    content: string;
};
