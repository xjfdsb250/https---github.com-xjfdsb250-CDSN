export type ArticleType = "ARTICLE" | "POST";

export type ArticleVisibility = "PUBLIC" | "PRIVATE" | "FOLLOWERS";

export type ArticleStatus = 0 | 1 | 3;

export type ArticleEditableStatus = 0 | 1;

export type ArticleMediaType = "IMAGE" | "VIDEO" | "FILE";

export type ArticleTagData = {
    tagId: number;
    name: string;
};

export type ArticleMediaData = {
    mediaId: number;
    mediaType: ArticleMediaType;
    mediaUrl: string;
    coverUrl: string | null;
    mimeType: string | null;
    fileSize: number | null;
    width: number | null;
    height: number | null;
    durationSeconds: number | null;
    sortOrder: number;
};

export type ArticleImageUploadType = "COVER" | "CONTENT_IMAGE";

export type ArticleImageUploadData = {
    imageType: ArticleImageUploadType;
    imageUrl: string;
    originalFilename: string | null;
    contentType: string | null;
    fileSize: number;
    width: number | null;
    height: number | null;
};

export type ArticleCategoryData = {
    categoryId: number;
    name: string;
    slug: string;
    description: string | null;
    sortOrder: number;
};

export type ArticleData = {
    articleId: number;
    authorId: number;
    authorUsername: string;
    authorNickname: string | null;
    authorAvatar: string;
    categoryId: number | null;
    categoryName: string | null;
    type: ArticleType;
    title: string | null;
    summary: string | null;
    coverUrl: string | null;
    visibility: ArticleVisibility;
    status: ArticleStatus;
    allowComment: boolean;
    pinned: boolean;
    featured: boolean;
    viewCount: number;
    commentCount: number;
    likeCount: number;
    favoriteCount: number;
    shareCount: number;
    wordCount: number;
    likedByMe: boolean;
    favoritedByMe: boolean;
    contentText: string | null;
    contentMarkdown: string | null;
    contentHtml: string | null;
    tocJson: string | null;
    tags: ArticleTagData[];
    mediaList: ArticleMediaData[];
    publishedAt: string | null;
    createdAt: string;
    updatedAt: string;
};

export type ArticlePageData = {
    records: ArticleData[];
    count: number;
    page: number;
    size: number;
    hasNext: boolean;
};

export type ArticleCommentData = {
    commentId: number;
    articleId: number;
    authorId: number;
    authorUsername: string;
    authorNickname: string | null;
    authorAvatar: string;
    parentId: number | null;
    rootId: number | null;
    replyToUserId: number | null;
    replyToUsername: string | null;
    replyToNickname: string | null;
    content: string;
    pinned: boolean;
    replyCount: number;
    likeCount: number;
    likedByMe: boolean;
    createdAt: string;
    updatedAt: string;
};

export type ArticleCommentPageData = {
    records: ArticleCommentData[];
    count: number;
    page: number;
    size: number;
    hasNext: boolean;
};

export type CreateArticleMediaRequest = {
    mediaType: ArticleMediaType;
    mediaUrl: string;
    coverUrl?: string | null;
    mimeType?: string | null;
    fileSize?: number | null;
    width?: number | null;
    height?: number | null;
    durationSeconds?: number | null;
    sortOrder?: number | null;
};

export type CreateArticleRequest = {
    type?: ArticleType;
    title?: string | null;
    summary?: string | null;
    coverUrl?: string | null;
    visibility?: ArticleVisibility;
    categoryId?: number | null;
    allowComment?: boolean;
    status?: ArticleEditableStatus;
    contentText?: string | null;
    contentMarkdown?: string | null;
    contentHtml?: string | null;
    tocJson?: string | null;
    tags?: string[];
    mediaList?: CreateArticleMediaRequest[];
};

export type UpdateArticleRequest = Partial<CreateArticleRequest>;

export type GetArticlesByPageParams = {
    page?: number;
    size?: number;
    authorId?: number | null;
    categoryId?: number | null;
    type?: ArticleType | null;
    keyword?: string | null;
};

export type GetMyArticlesByPageParams = {
    page?: number;
    size?: number;
    status?: ArticleEditableStatus | null;
    keyword?: string | null;
};

export type ReportArticleRequest = {
    reason: string;
};

export type PublishArticleCommentRequest = {
    parentId?: number | null;
    content: string;
};

export type GetArticleCommentsByPageParams = {
    page?: number;
    size?: number;
};

export type ReportArticleCommentRequest = {
    reason: string;
};

export type ArticleEditorFormValues = {
    type: ArticleType;
    title: string;
    summary: string;
    visibility: ArticleVisibility;
    categoryId?: number;
    allowComment: boolean;
    tags: string[];
    contentHtml: string;
};

export type ArticleEditorSubmissionAction = "draft" | "publish";

export type ArticleEditorSubmissionResult = {
    articleId: number;
    title: string | null;
    status: ArticleEditableStatus;
};

export type ArticleEditorPreviewItem = {
    label: string;
    value: string;
};

export type UserSpaceArticleMode = "published" | "draft";

export type UserSpaceArticleCardItem = {
    articleId: number;
    title: string;
    summary: string;
    coverUrl: string;
    typeLabel: string;
    statusLabel: string;
    visibility: ArticleVisibility;
    visibilityLabel: string;
    visibilityTagColor: string;
    publishedAt: string;
    metricItems: ArticleEditorPreviewItem[];
    tags: string[];
};

export type UserSpaceArticleListProps = {
    isSelfSpace: boolean;
    mode: UserSpaceArticleMode;
    articles: UserSpaceArticleCardItem[];
    loading: boolean;
    page: number;
    pageSize: number;
    total: number;
    emptyDescription: string;
    onModeChange: (mode: UserSpaceArticleMode) => void;
    onPageChange: (page: number, pageSize: number) => void;
    onArticleClick: (articleId: number) => void;
};

export type ArticleDetailViewData = {
    articleId: number;
    title: string;
    summary: string;
    coverUrl: string;
    contentHtml: string;
    authorId: number;
    authorName: string;
    authorAvatar: string;
    categoryName: string;
    typeLabel: string;
    statusLabel: string;
    visibilityLabel: string;
    publishedAt: string;
    tags: string[];
    viewCount: number;
    commentCount: number;
    likeCount: number;
    favoriteCount: number;
    wordCount: number;
    likedByMe: boolean;
    favoritedByMe: boolean;
    allowComment: boolean;
};
