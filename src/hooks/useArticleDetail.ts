import {
    getArticleCommentRepliesByPageApi,
    getArticleCommentsByPageApi,
    getArticleDetailApi,
    publishArticleCommentApi,
    setArticleCommentLikedApi,
    setArticleCommentUnlikedApi,
    setArticleFavoritedApi,
    setArticleLikedApi,
    setArticleUnfavoritedApi,
    setArticleUnlikedApi,
} from "@/apis/article";
import { ARTICLE_DETAIL_TEXT, ARTICLE_TEXT, COMMON_TEXT } from "@/constants";
import type {
    ApiResponse,
    ArticleCommentData,
    ArticleCommentPageData,
    ArticleData,
    ArticleDetailViewData,
    GuestBookMessageItem,
    GuestBookPageResult,
    GuestBookReplyItem,
} from "@/type";
import { buildResourceUrl, formatDateTime, useUserInfo } from "@/utils";
import { message } from "antd";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

type ReplyPanelState = GuestBookPageResult<GuestBookReplyItem> & {
    loading: boolean;
    expanded: boolean;
    loaded: boolean;
};

const DEFAULT_COMMENT_PAGE = 1;
const DEFAULT_REPLY_PAGE = 1;
const REPLY_PAGE_SIZE = 5;

const createEmptyPageResult = <T,>(size: number): GuestBookPageResult<T> => ({
    items: [],
    page: 1,
    size,
    total: 0,
    totalPages: 0,
});

const getNumberValue = (value: unknown): number | undefined => {
    if (typeof value === "number" && Number.isFinite(value)) {
        return value;
    }

    if (typeof value === "string" && value.trim()) {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : undefined;
    }

    return undefined;
};

const formatDisplayDateTime = (value: string | null) => {
    if (!value) {
        return ARTICLE_DETAIL_TEXT.unknownDate;
    }

    const parsedDate = new Date(value);
    if (Number.isNaN(parsedDate.getTime())) {
        return value.replace("T", " ").slice(0, 16);
    }

    return formatDateTime(parsedDate);
};

const normalizeResponsePage = (rawPage: number | undefined, requestedPage: number) => {
    if (rawPage === undefined) {
        return requestedPage;
    }

    if (rawPage === requestedPage - 1) {
        return rawPage + 1;
    }

    return rawPage <= 0 ? 1 : rawPage;
};

const resolveCommentAuthorName = (comment: ArticleCommentData) => {
    return comment.authorNickname || comment.authorUsername || COMMON_TEXT.guestDisplayName;
};

const normalizeCommentToMessage = (comment: ArticleCommentData): GuestBookMessageItem => ({
    messageId: comment.commentId,
    boardOwnerId: comment.articleId,
    authorId: comment.authorId,
    authorName: resolveCommentAuthorName(comment),
    authorAvatar: buildResourceUrl(comment.authorAvatar),
    parentId: comment.parentId,
    rootId: comment.rootId,
    content: comment.content,
    pinned: comment.pinned,
    createdAt: formatDisplayDateTime(comment.createdAt),
    createdAtTimestamp: new Date(comment.createdAt).getTime() || 0,
    updatedAt: formatDisplayDateTime(comment.updatedAt),
    replyCount: comment.replyCount,
    likeCount: comment.likeCount,
    likedByMe: comment.likedByMe,
});

const normalizeCommentToReply = (comment: ArticleCommentData): GuestBookReplyItem => ({
    messageId: comment.commentId,
    boardOwnerId: comment.articleId,
    authorId: comment.authorId,
    authorName: resolveCommentAuthorName(comment),
    replyToName: comment.replyToNickname || comment.replyToUsername || "",
    authorAvatar: buildResourceUrl(comment.authorAvatar),
    parentId: comment.parentId,
    rootId: comment.rootId,
    content: comment.content,
    pinned: comment.pinned,
    createdAt: formatDisplayDateTime(comment.createdAt),
    createdAtTimestamp: new Date(comment.createdAt).getTime() || 0,
    updatedAt: formatDisplayDateTime(comment.updatedAt),
    likeCount: comment.likeCount,
    likedByMe: comment.likedByMe,
});

const normalizePageResult = <T,>(
    pageData: ArticleCommentPageData | undefined,
    requestedPage: number,
    requestedSize: number,
    normalizeItem: (comment: ArticleCommentData) => T,
): GuestBookPageResult<T> => {
    const items = (pageData?.records ?? []).map(normalizeItem);
    const page = normalizeResponsePage(pageData?.page, requestedPage);
    const size = pageData?.size ?? requestedSize;
    const total = pageData?.count ?? 0;

    return {
        items,
        page,
        size,
        total,
        totalPages: size > 0 ? Math.ceil(total / size) : 0,
    };
};

const getArticleTypeLabel = (article: ArticleData) => {
    return article.type === "POST" ? ARTICLE_DETAIL_TEXT.postType : ARTICLE_DETAIL_TEXT.articleType;
};

const getArticleStatusLabel = (article: ArticleData) => {
    return article.status === ARTICLE_TEXT.draftStatus ? ARTICLE_DETAIL_TEXT.draftStatus : ARTICLE_DETAIL_TEXT.publishedStatus;
};

const getArticleVisibilityLabel = (article: ArticleData) => {
    if (article.visibility === "PRIVATE") {
        return ARTICLE_DETAIL_TEXT.privateVisibility;
    }

    if (article.visibility === "FOLLOWERS") {
        return ARTICLE_DETAIL_TEXT.followersVisibility;
    }

    return ARTICLE_DETAIL_TEXT.publicVisibility;
};

const normalizeArticleContentHtml = (html: string | null) => {
    if (!html || typeof document === "undefined") {
        return html || "";
    }

    const container = document.createElement("div");
    container.innerHTML = html;
    Array.from(container.querySelectorAll("img")).forEach((image) => {
        const imageSrc = buildResourceUrl(image.getAttribute("src"));
        if (imageSrc) {
            image.setAttribute("src", imageSrc);
        }
    });

    return container.innerHTML;
};

const normalizeArticleDetail = (article: ArticleData): ArticleDetailViewData => ({
    articleId: article.articleId,
    title: article.title || ARTICLE_DETAIL_TEXT.untitledArticle,
    summary: article.summary || ARTICLE_DETAIL_TEXT.noSummary,
    coverUrl: buildResourceUrl(article.coverUrl),
    contentHtml: normalizeArticleContentHtml(article.contentHtml),
    authorId: article.authorId,
    authorName: article.authorNickname || article.authorUsername || COMMON_TEXT.guestDisplayName,
    authorAvatar: buildResourceUrl(article.authorAvatar),
    categoryName: article.categoryName || ARTICLE_DETAIL_TEXT.categoryEmpty,
    typeLabel: getArticleTypeLabel(article),
    statusLabel: getArticleStatusLabel(article),
    visibilityLabel: getArticleVisibilityLabel(article),
    publishedAt: formatDisplayDateTime(article.publishedAt || article.createdAt),
    tags: article.tags.map((tag) => tag.name).filter(Boolean),
    viewCount: article.viewCount,
    commentCount: article.commentCount,
    likeCount: article.likeCount,
    favoriteCount: article.favoriteCount,
    wordCount: article.wordCount,
    likedByMe: article.likedByMe,
    favoritedByMe: article.favoritedByMe,
    allowComment: article.allowComment,
});

function useArticleDetail() {
    const navigate = useNavigate();
    const { userId } = useUserInfo();
    const { articleId } = useParams();
    const normalizedArticleId = getNumberValue(articleId);
    const currentUserId = getNumberValue(userId);
    const [isDetailLoading, setIsDetailLoading] = useState(false);
    const [articleDetail, setArticleDetail] = useState<ArticleDetailViewData | null>(null);
    const [articleActionLoading, setArticleActionLoading] = useState(false);
    const [commentDraft, setCommentDraft] = useState("");
    const [commentSubmitting, setCommentSubmitting] = useState(false);
    const [commentsLoading, setCommentsLoading] = useState(false);
    const [commentPageState, setCommentPageState] = useState<GuestBookPageResult<GuestBookMessageItem>>(
        createEmptyPageResult<GuestBookMessageItem>(ARTICLE_TEXT.commentPageSize)
    );
    const [replyStateMap, setReplyStateMap] = useState<Record<number, ReplyPanelState>>({});
    const [commentLikeLoadingMap, setCommentLikeLoadingMap] = useState<Record<number, boolean>>({});
    const [replyDraftMap, setReplyDraftMap] = useState<Record<number, string>>({});
    const [replyComposerOpenMap, setReplyComposerOpenMap] = useState<Record<number, boolean>>({});
    const [replySubmittingMap, setReplySubmittingMap] = useState<Record<number, boolean>>({});
    const [replyLikeLoadingMap, setReplyLikeLoadingMap] = useState<Record<number, boolean>>({});
    const [nestedReplyDraftMap, setNestedReplyDraftMap] = useState<Record<number, string>>({});
    const [nestedReplyComposerOpenMap, setNestedReplyComposerOpenMap] = useState<Record<number, boolean>>({});
    const [nestedReplySubmittingMap, setNestedReplySubmittingMap] = useState<Record<number, boolean>>({});
    const commentRequestIdRef = useRef(0);
    const replyRequestIdMapRef = useRef<Record<number, number>>({});

    const loadArticleDetail = useCallback(async () => {
        if (!normalizedArticleId) {
            setArticleDetail(null);
            return;
        }

        const requestId = normalizedArticleId;

        void Promise.resolve().then(() => {
            if (requestId === normalizedArticleId) {
                setIsDetailLoading(true);
            }
        });

        try {
            const response = await getArticleDetailApi(normalizedArticleId) as ApiResponse<ArticleData>;

            if (response?.code !== 200 || !response.data) {
                throw new Error(response?.message || ARTICLE_DETAIL_TEXT.articleLoadFailed);
            }

            setArticleDetail(normalizeArticleDetail(response.data));
        } catch (error) {
            setArticleDetail(null);
            message.error(error instanceof Error ? error.message : ARTICLE_DETAIL_TEXT.articleLoadFailed);
        } finally {
            setIsDetailLoading(false);
        }
    }, [normalizedArticleId]);

    const loadComments = useCallback(async (
        page: number = DEFAULT_COMMENT_PAGE,
        size: number = ARTICLE_TEXT.commentPageSize,
    ) => {
        if (!normalizedArticleId) {
            setCommentPageState(createEmptyPageResult<GuestBookMessageItem>(size));
            return;
        }

        const requestId = commentRequestIdRef.current + 1;
        commentRequestIdRef.current = requestId;

        void Promise.resolve().then(() => {
            if (commentRequestIdRef.current === requestId) {
                setCommentsLoading(true);
            }
        });

        try {
            const response = await getArticleCommentsByPageApi(normalizedArticleId, {
                page: page - 1,
                size,
            }) as ApiResponse<ArticleCommentPageData>;

            if (commentRequestIdRef.current !== requestId) {
                return;
            }

            if (response?.code !== 200) {
                throw new Error(response?.message || ARTICLE_DETAIL_TEXT.commentLoadFailed);
            }

            setCommentPageState(normalizePageResult(response.data, page, size, normalizeCommentToMessage));
        } catch (error) {
            if (commentRequestIdRef.current === requestId) {
                setCommentPageState(createEmptyPageResult<GuestBookMessageItem>(size));
                message.error(error instanceof Error ? error.message : ARTICLE_DETAIL_TEXT.commentLoadFailed);
            }
        } finally {
            if (commentRequestIdRef.current === requestId) {
                setCommentsLoading(false);
            }
        }
    }, [normalizedArticleId]);

    useEffect(() => {
        void loadArticleDetail();
    }, [loadArticleDetail]);

    useEffect(() => {
        setReplyStateMap({});
        setReplyDraftMap({});
        setReplyComposerOpenMap({});
        setNestedReplyDraftMap({});
        setNestedReplyComposerOpenMap({});
        void loadComments();
    }, [loadComments, normalizedArticleId]);

    const updateArticleDetail = useCallback((updater: (currentArticle: ArticleDetailViewData) => ArticleDetailViewData) => {
        setArticleDetail((currentArticle) => currentArticle ? updater(currentArticle) : currentArticle);
    }, []);

    const toggleArticleLike = useCallback(async () => {
        if (!articleDetail || articleActionLoading) {
            return;
        }

        setArticleActionLoading(true);

        try {
            const response = articleDetail.likedByMe
                ? await setArticleUnlikedApi(articleDetail.articleId) as ApiResponse<null>
                : await setArticleLikedApi(articleDetail.articleId) as ApiResponse<null>;

            if (response?.code !== 200) {
                throw new Error(response?.message || ARTICLE_DETAIL_TEXT.commentLikeFailed);
            }

            updateArticleDetail((currentArticle) => ({
                ...currentArticle,
                likedByMe: !currentArticle.likedByMe,
                likeCount: Math.max(0, currentArticle.likeCount + (currentArticle.likedByMe ? -1 : 1)),
            }));
        } catch (error) {
            message.error(error instanceof Error ? error.message : COMMON_TEXT.requestFailed);
        } finally {
            setArticleActionLoading(false);
        }
    }, [articleActionLoading, articleDetail, updateArticleDetail]);

    const toggleArticleFavorite = useCallback(async () => {
        if (!articleDetail || articleActionLoading) {
            return;
        }

        setArticleActionLoading(true);

        try {
            const response = articleDetail.favoritedByMe
                ? await setArticleUnfavoritedApi(articleDetail.articleId) as ApiResponse<null>
                : await setArticleFavoritedApi(articleDetail.articleId) as ApiResponse<null>;

            if (response?.code !== 200) {
                throw new Error(response?.message || COMMON_TEXT.requestFailed);
            }

            updateArticleDetail((currentArticle) => ({
                ...currentArticle,
                favoritedByMe: !currentArticle.favoritedByMe,
                favoriteCount: Math.max(0, currentArticle.favoriteCount + (currentArticle.favoritedByMe ? -1 : 1)),
            }));
        } catch (error) {
            message.error(error instanceof Error ? error.message : COMMON_TEXT.requestFailed);
        } finally {
            setArticleActionLoading(false);
        }
    }, [articleActionLoading, articleDetail, updateArticleDetail]);

    const submitComment = useCallback(async () => {
        if (!normalizedArticleId || !commentDraft.trim() || commentSubmitting || !articleDetail?.allowComment) {
            return;
        }

        setCommentSubmitting(true);

        try {
            const response = await publishArticleCommentApi(normalizedArticleId, {
                content: commentDraft.trim(),
            }) as ApiResponse<ArticleCommentData>;

            if (response?.code !== 200) {
                throw new Error(response?.message || ARTICLE_DETAIL_TEXT.commentPublishFailed);
            }

            setCommentDraft("");
            updateArticleDetail((article) => ({
                ...article,
                commentCount: article.commentCount + 1,
            }));
            message.success(ARTICLE_DETAIL_TEXT.commentPublishSuccess);
            await loadComments(DEFAULT_COMMENT_PAGE, commentPageState.size || ARTICLE_TEXT.commentPageSize);
        } catch (error) {
            message.error(error instanceof Error ? error.message : ARTICLE_DETAIL_TEXT.commentPublishFailed);
        } finally {
            setCommentSubmitting(false);
        }
    }, [articleDetail?.allowComment, commentDraft, commentPageState.size, commentSubmitting, loadComments, normalizedArticleId, updateArticleDetail]);

    const loadReplies = useCallback(async (
        commentId: number,
        page: number = DEFAULT_REPLY_PAGE,
        size: number = REPLY_PAGE_SIZE,
    ) => {
        const requestId = (replyRequestIdMapRef.current[commentId] ?? 0) + 1;
        replyRequestIdMapRef.current[commentId] = requestId;

        setReplyStateMap((currentMap) => {
            const currentState = currentMap[commentId];
            return {
                ...currentMap,
                [commentId]: {
                    ...(currentState ?? createEmptyPageResult<GuestBookReplyItem>(size)),
                    loading: true,
                    expanded: true,
                    loaded: currentState?.loaded ?? false,
                },
            };
        });

        try {
            const response = await getArticleCommentRepliesByPageApi(commentId, {
                page: page - 1,
                size,
            }) as ApiResponse<ArticleCommentPageData>;

            if (replyRequestIdMapRef.current[commentId] !== requestId) {
                return;
            }

            if (response?.code !== 200) {
                throw new Error(response?.message || ARTICLE_DETAIL_TEXT.replyLoadFailed);
            }

            const pageResult = normalizePageResult(response.data, page, size, normalizeCommentToReply);
            setReplyStateMap((currentMap) => ({
                ...currentMap,
                [commentId]: {
                    ...pageResult,
                    loading: false,
                    expanded: true,
                    loaded: true,
                },
            }));
        } catch (error) {
            if (replyRequestIdMapRef.current[commentId] === requestId) {
                message.error(error instanceof Error ? error.message : ARTICLE_DETAIL_TEXT.replyLoadFailed);
                setReplyStateMap((currentMap) => {
                    const currentState = currentMap[commentId];
                    return {
                        ...currentMap,
                        [commentId]: {
                            ...(currentState ?? createEmptyPageResult<GuestBookReplyItem>(size)),
                            loading: false,
                            expanded: true,
                            loaded: currentState?.loaded ?? false,
                        },
                    };
                });
            }
        }
    }, []);

    const updateCommentItem = useCallback((commentId: number, updater: (comment: GuestBookMessageItem) => GuestBookMessageItem) => {
        setCommentPageState((currentState) => ({
            ...currentState,
            items: currentState.items.map((comment) => comment.messageId === commentId ? updater(comment) : comment),
        }));
    }, []);

    const updateReplyItem = useCallback((
        commentId: number,
        replyId: number,
        updater: (reply: GuestBookReplyItem) => GuestBookReplyItem,
    ) => {
        setReplyStateMap((currentMap) => {
            const currentState = currentMap[commentId];

            if (!currentState) {
                return currentMap;
            }

            return {
                ...currentMap,
                [commentId]: {
                    ...currentState,
                    items: currentState.items.map((reply) => reply.messageId === replyId ? updater(reply) : reply),
                },
            };
        });
    }, []);

    const toggleCommentLike = useCallback(async (commentId: number) => {
        const currentComment = commentPageState.items.find((comment) => comment.messageId === commentId);

        if (!currentComment || commentLikeLoadingMap[commentId]) {
            return;
        }

        setCommentLikeLoadingMap((currentMap) => ({ ...currentMap, [commentId]: true }));

        try {
            const response = currentComment.likedByMe
                ? await setArticleCommentUnlikedApi(commentId) as ApiResponse<null>
                : await setArticleCommentLikedApi(commentId) as ApiResponse<null>;

            if (response?.code !== 200) {
                throw new Error(response?.message || ARTICLE_DETAIL_TEXT.commentLikeFailed);
            }

            updateCommentItem(commentId, (comment) => ({
                ...comment,
                likedByMe: !comment.likedByMe,
                likeCount: Math.max(0, comment.likeCount + (comment.likedByMe ? -1 : 1)),
            }));
        } catch (error) {
            message.error(error instanceof Error ? error.message : ARTICLE_DETAIL_TEXT.commentLikeFailed);
        } finally {
            setCommentLikeLoadingMap((currentMap) => ({ ...currentMap, [commentId]: false }));
        }
    }, [commentLikeLoadingMap, commentPageState.items, updateCommentItem]);

    const toggleReplyLike = useCallback(async (commentId: number, replyId: number) => {
        const currentReply = replyStateMap[commentId]?.items.find((reply) => reply.messageId === replyId);

        if (!currentReply || replyLikeLoadingMap[replyId]) {
            return;
        }

        setReplyLikeLoadingMap((currentMap) => ({ ...currentMap, [replyId]: true }));

        try {
            const response = currentReply.likedByMe
                ? await setArticleCommentUnlikedApi(replyId) as ApiResponse<null>
                : await setArticleCommentLikedApi(replyId) as ApiResponse<null>;

            if (response?.code !== 200) {
                throw new Error(response?.message || ARTICLE_DETAIL_TEXT.commentLikeFailed);
            }

            updateReplyItem(commentId, replyId, (reply) => ({
                ...reply,
                likedByMe: !reply.likedByMe,
                likeCount: Math.max(0, reply.likeCount + (reply.likedByMe ? -1 : 1)),
            }));
        } catch (error) {
            message.error(error instanceof Error ? error.message : ARTICLE_DETAIL_TEXT.commentLikeFailed);
        } finally {
            setReplyLikeLoadingMap((currentMap) => ({ ...currentMap, [replyId]: false }));
        }
    }, [replyLikeLoadingMap, replyStateMap, updateReplyItem]);

    const toggleReplyComposer = useCallback(async (commentId: number) => {
        const nextOpen = !replyComposerOpenMap[commentId];
        setReplyComposerOpenMap((currentMap) => nextOpen ? { [commentId]: true } : { ...currentMap, [commentId]: false });

        const currentComment = commentPageState.items.find((comment) => comment.messageId === commentId);
        if (nextOpen && currentComment && currentComment.replyCount > 0 && !replyStateMap[commentId]?.loaded) {
            await loadReplies(commentId);
        }
    }, [commentPageState.items, loadReplies, replyComposerOpenMap, replyStateMap]);

    const toggleNestedReplyComposer = useCallback((replyId: number) => {
        setNestedReplyComposerOpenMap((currentMap) => ({
            ...currentMap,
            [replyId]: !currentMap[replyId],
        }));
    }, []);

    const submitReply = useCallback(async (commentId: number) => {
        if (!normalizedArticleId || replySubmittingMap[commentId]) {
            return;
        }

        const draft = replyDraftMap[commentId] ?? "";
        if (!draft.trim()) {
            return;
        }

        setReplySubmittingMap((currentMap) => ({ ...currentMap, [commentId]: true }));

        try {
            const response = await publishArticleCommentApi(normalizedArticleId, {
                parentId: commentId,
                content: draft.trim(),
            }) as ApiResponse<ArticleCommentData>;

            if (response?.code !== 200) {
                throw new Error(response?.message || ARTICLE_DETAIL_TEXT.replyPublishFailed);
            }

            setReplyDraftMap((currentMap) => ({ ...currentMap, [commentId]: "" }));
            setReplyComposerOpenMap((currentMap) => ({ ...currentMap, [commentId]: false }));
            updateCommentItem(commentId, (comment) => ({ ...comment, replyCount: comment.replyCount + 1 }));
            updateArticleDetail((article) => ({ ...article, commentCount: article.commentCount + 1 }));
            message.success(ARTICLE_DETAIL_TEXT.replyPublishSuccess);
            await loadReplies(commentId, DEFAULT_REPLY_PAGE, replyStateMap[commentId]?.size || REPLY_PAGE_SIZE);
        } catch (error) {
            message.error(error instanceof Error ? error.message : ARTICLE_DETAIL_TEXT.replyPublishFailed);
        } finally {
            setReplySubmittingMap((currentMap) => ({ ...currentMap, [commentId]: false }));
        }
    }, [loadReplies, normalizedArticleId, replyDraftMap, replyStateMap, replySubmittingMap, updateArticleDetail, updateCommentItem]);

    const submitNestedReply = useCallback(async (commentId: number, parentReplyId: number) => {
        if (!normalizedArticleId || nestedReplySubmittingMap[parentReplyId]) {
            return;
        }

        const draft = nestedReplyDraftMap[parentReplyId] ?? "";
        if (!draft.trim()) {
            return;
        }

        setNestedReplySubmittingMap((currentMap) => ({ ...currentMap, [parentReplyId]: true }));

        try {
            const response = await publishArticleCommentApi(normalizedArticleId, {
                parentId: parentReplyId,
                content: draft.trim(),
            }) as ApiResponse<ArticleCommentData>;

            if (response?.code !== 200) {
                throw new Error(response?.message || ARTICLE_DETAIL_TEXT.replyPublishFailed);
            }

            setNestedReplyDraftMap((currentMap) => ({ ...currentMap, [parentReplyId]: "" }));
            setNestedReplyComposerOpenMap((currentMap) => ({ ...currentMap, [parentReplyId]: false }));
            updateCommentItem(commentId, (comment) => ({ ...comment, replyCount: comment.replyCount + 1 }));
            updateArticleDetail((article) => ({ ...article, commentCount: article.commentCount + 1 }));
            message.success(ARTICLE_DETAIL_TEXT.replyPublishSuccess);
            await loadReplies(commentId, DEFAULT_REPLY_PAGE, replyStateMap[commentId]?.size || REPLY_PAGE_SIZE);
        } catch (error) {
            message.error(error instanceof Error ? error.message : ARTICLE_DETAIL_TEXT.replyPublishFailed);
        } finally {
            setNestedReplySubmittingMap((currentMap) => ({ ...currentMap, [parentReplyId]: false }));
        }
    }, [loadReplies, nestedReplyDraftMap, nestedReplySubmittingMap, normalizedArticleId, replyStateMap, updateArticleDetail, updateCommentItem]);

    const toggleReplies = useCallback(async (commentId: number) => {
        const currentState = replyStateMap[commentId];

        if (currentState?.expanded) {
            setReplyStateMap((currentMap) => ({
                ...currentMap,
                [commentId]: { ...currentState, expanded: false },
            }));
            return;
        }

        if (currentState?.loaded) {
            setReplyStateMap((currentMap) => ({
                ...currentMap,
                [commentId]: { ...currentState, expanded: true },
            }));
            return;
        }

        await loadReplies(commentId);
    }, [loadReplies, replyStateMap]);

    const changeCommentPage = useCallback(async (page: number, size: number) => {
        await loadComments(page, size);
        setReplyStateMap({});
    }, [loadComments]);

    const changeReplyPage = useCallback(async (commentId: number, page: number, size: number) => {
        await loadReplies(commentId, page, size);
    }, [loadReplies]);

    const commentThreadText = useMemo(() => ({
        emptyDescription: ARTICLE_DETAIL_TEXT.commentEmptyDescription,
        replyEmptyDescription: ARTICLE_DETAIL_TEXT.replyEmptyDescription,
        likeLabel: ARTICLE_DETAIL_TEXT.likeLabel,
        unlikeLabel: ARTICLE_DETAIL_TEXT.unlikeLabel,
        pinLabel: ARTICLE_DETAIL_TEXT.pinLabel,
        unpinLabel: ARTICLE_DETAIL_TEXT.unpinLabel,
        deleteLabel: ARTICLE_DETAIL_TEXT.deleteLabel,
        pinnedTag: ARTICLE_DETAIL_TEXT.pinnedTag,
        commentLabel: ARTICLE_DETAIL_TEXT.commentActionLabel,
        replyPlaceholder: ARTICLE_DETAIL_TEXT.replyPlaceholder,
        nestedReplyPlaceholder: ARTICLE_DETAIL_TEXT.nestedReplyPlaceholder,
        replyButton: ARTICLE_DETAIL_TEXT.replyButton,
        replyingButton: ARTICLE_DETAIL_TEXT.replyingButton,
        replyToLabel: ARTICLE_DETAIL_TEXT.replyToLabel,
        replyCountLabel: ARTICLE_DETAIL_TEXT.replyCountLabel,
        showReplies: ARTICLE_DETAIL_TEXT.showReplies,
        hideReplies: ARTICLE_DETAIL_TEXT.hideReplies,
    }), []);

    const canUpdateArticle = Boolean(articleDetail && currentUserId && articleDetail.authorId === currentUserId);

    const goUpdateArticle = useCallback(() => {
        if (!articleDetail) {
            return;
        }

        navigate(`/articles/${articleDetail.articleId}/update`);
    }, [articleDetail, navigate]);

    return {
        articleDetail,
        canUpdateArticle,
        isDetailLoading,
        articleActionLoading,
        commentDraft,
        commentSubmitting,
        commentsLoading,
        canSubmitComment: Boolean(commentDraft.trim()) && Boolean(articleDetail?.allowComment) && !commentSubmitting,
        commentPageState,
        replyStateMap,
        commentLikeLoadingMap,
        replyDraftMap,
        replyComposerOpenMap,
        replySubmittingMap,
        replyLikeLoadingMap,
        nestedReplyDraftMap,
        nestedReplyComposerOpenMap,
        nestedReplySubmittingMap,
        commentThreadText,
        updateCommentDraft: setCommentDraft,
        updateReplyDraft: (commentId: number, value: string) => setReplyDraftMap((currentMap) => ({ ...currentMap, [commentId]: value })),
        updateNestedReplyDraft: (replyId: number, value: string) => setNestedReplyDraftMap((currentMap) => ({ ...currentMap, [replyId]: value })),
        submitComment,
        toggleArticleLike,
        toggleArticleFavorite,
        toggleCommentLike,
        toggleReplyLike,
        toggleReplyComposer,
        toggleNestedReplyComposer,
        submitReply,
        submitNestedReply,
        toggleReplies,
        changeCommentPage,
        changeReplyPage,
        goBack: () => navigate(-1),
        goUpdateArticle,
    };
}

export default useArticleDetail;
