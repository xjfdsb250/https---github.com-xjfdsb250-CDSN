import {
    getGuestBookMessagesByPageApi,
    getMessagesReplyByPageApi,
    publishGuestBookMessageApi,
    setMessageLikedApi,
    setMessageUnlikedApi,
} from "@/apis";
import { getInfoByIdApi } from "@/apis/user";
import { API_BASE_URL, COMMON_TEXT, GUEST_BOOK_TEXT } from "@/constants";
import type { ApiResponse, GuestBookMessage, GuestBookPageResult, GuestBookReply, userInfoType } from "@/type";
import { formatDateTime, useUserInfo } from "@/utils";
import { message } from "antd";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

type UnknownRecord = Record<string, unknown>;

type ReplyPanelState = GuestBookPageResult<GuestBookReply> & {
    loading: boolean;
    expanded: boolean;
    loaded: boolean;
};

const DEFAULT_MESSAGE_PAGE = 1;
const DEFAULT_REPLY_PAGE = 1;

const createEmptyPageResult = <T,>(size: number): GuestBookPageResult<T> => ({
    items: [],
    page: 1,
    size,
    total: 0,
    totalPages: 0,
});

const isRecord = (value: unknown): value is UnknownRecord => {
    return typeof value === "object" && value !== null;
};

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

const getStringValue = (value: unknown): string => {
    if (typeof value === "string") {
        return value;
    }

    if (typeof value === "number") {
        return String(value);
    }

    return "";
};

const getBooleanValue = (value: unknown): boolean => {
    if (typeof value === "boolean") {
        return value;
    }

    if (typeof value === "number") {
        return value !== 0;
    }

    if (typeof value === "string") {
        return value === "true" || value === "1";
    }

    return false;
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

const normalizeAvatarUrl = (value: unknown) => {
    const rawAvatar = getStringValue(value);

    if (!rawAvatar) {
        return "";
    }

    if (rawAvatar.startsWith("http") || rawAvatar.startsWith("blob:")) {
        return rawAvatar;
    }

    return `${API_BASE_URL}${rawAvatar}`;
};

const formatDisplayDateTime = (value: unknown) => {
    if (value instanceof Date) {
        return formatDateTime(value);
    }

    const rawValue = getStringValue(value);
    if (!rawValue) {
        return "";
    }

    const parsedDate = new Date(rawValue);
    if (Number.isNaN(parsedDate.getTime())) {
        return rawValue.replace("T", " ").slice(0, 16);
    }

    return formatDateTime(parsedDate);
};

const resolveAuthorName = (record: UnknownRecord) => {
    const nestedUser = isRecord(record.user) ? record.user : undefined;

    return getStringValue(
        record.authorNickname
        ?? record.authorUsername
        ?? nestedUser?.nickname
        ?? nestedUser?.username
    ) || COMMON_TEXT.guestDisplayName;
};

const resolveAuthorAvatar = (record: UnknownRecord) => {
    const nestedUser = isRecord(record.user) ? record.user : undefined;

    return normalizeAvatarUrl(
        record.authorAvatar
        ?? nestedUser?.avatar
    );
};

const normalizeMessageItem = (value: unknown): GuestBookMessage | null => {
    if (!isRecord(value)) {
        return null;
    }

    const nestedUser = isRecord(value.user) ? value.user : undefined;
    const id = getNumberValue(value.id ?? value.messageId);

    if (!id) {
        return null;
    }

    return {
        id,
        boardOwnerId: getNumberValue(value.boardOwnerId),
        authorId: getNumberValue(value.authorId ?? value.userId ?? nestedUser?.userId),
        authorName: resolveAuthorName(value),
        authorAvatar: resolveAuthorAvatar(value),
        parentId: getNumberValue(value.parentId),
        rootId: getNumberValue(value.rootId),
        content: getStringValue(value.content ?? value.messageContent ?? value.message),
        pinned: getBooleanValue(value.pinned),
        createdAt: formatDisplayDateTime(value.createdAt ?? value.createTime ?? value.gmtCreate ?? value.time),
        updatedAt: formatDisplayDateTime(value.updatedAt ?? value.updateTime ?? value.gmtModified),
        replyCount: getNumberValue(value.replyCount ?? value.replyTotal ?? value.replyNum ?? value.childrenCount) ?? 0,
        likeCount: getNumberValue(value.likeCount ?? value.likes ?? value.thumbsUpCount) ?? 0,
        likedByMe: getBooleanValue(value.likedByMe),
    };
};

const normalizeReplyItem = (value: unknown): GuestBookReply | null => {
    if (!isRecord(value)) {
        return null;
    }

    const nestedUser = isRecord(value.user) ? value.user : undefined;
    const id = getNumberValue(value.id ?? value.replyId);

    if (!id) {
        return null;
    }

    return {
        id,
        boardOwnerId: getNumberValue(value.boardOwnerId),
        authorId: getNumberValue(value.authorId ?? value.userId ?? nestedUser?.userId),
        authorName: resolveAuthorName(value),
        authorAvatar: resolveAuthorAvatar(value),
        parentId: getNumberValue(value.parentId),
        rootId: getNumberValue(value.rootId),
        content: getStringValue(value.content ?? value.messageContent ?? value.message),
        pinned: getBooleanValue(value.pinned),
        createdAt: formatDisplayDateTime(value.createdAt ?? value.createTime ?? value.gmtCreate ?? value.time),
        updatedAt: formatDisplayDateTime(value.updatedAt ?? value.updateTime ?? value.gmtModified),
        likeCount: getNumberValue(value.likeCount ?? value.likes ?? value.thumbsUpCount) ?? 0,
        likedByMe: getBooleanValue(value.likedByMe),
    };
};

const normalizePageResult = <T,>(
    value: unknown,
    requestedPage: number,
    requestedSize: number,
    normalizeItem: (item: unknown) => T | null,
): GuestBookPageResult<T> => {
    const data = isRecord(value) ? value : {};
    const rawList =
        data.records
        ?? data.content
        ?? data.list
        ?? data.items
        ?? data.rows
        ?? data.data
        ?? [];

    const items = Array.isArray(rawList)
        ? rawList.map(normalizeItem).filter((item): item is T => item !== null)
        : [];

    const current = getNumberValue(data.current ?? data.page ?? data.pageNum);
    const springPage = getNumberValue(data.number);
    const page = springPage !== undefined
        ? springPage + 1
        : normalizeResponsePage(current, requestedPage);

    const size = getNumberValue(data.size ?? data.pageSize) ?? requestedSize;
    const total = getNumberValue(data.total ?? data.totalElements) ?? items.length;
    const totalPages = getNumberValue(data.pages ?? data.totalPages)
        ?? (size > 0 ? Math.ceil(total / size) : 0);

    return {
        items,
        page,
        size,
        total,
        totalPages,
    };
};

const useGuestBook = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const { userId, userInfo, avatarSrc } = useUserInfo();
    const [loading, setLoading] = useState(false);
    const [ownerInfo, setOwnerInfo] = useState<userInfoType | null>(userInfo ?? null);
    const [draft, setDraft] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [messagesLoading, setMessagesLoading] = useState(false);
    const [messagePageState, setMessagePageState] = useState<GuestBookPageResult<GuestBookMessage>>(
        createEmptyPageResult<GuestBookMessage>(GUEST_BOOK_TEXT.pageSize)
    );
    const [replyStateMap, setReplyStateMap] = useState<Record<number, ReplyPanelState>>({});
    const [messageLikeLoadingMap, setMessageLikeLoadingMap] = useState<Record<number, boolean>>({});
    const [replyDraftMap, setReplyDraftMap] = useState<Record<number, string>>({});
    const [replyComposerOpenMap, setReplyComposerOpenMap] = useState<Record<number, boolean>>({});
    const [replySubmittingMap, setReplySubmittingMap] = useState<Record<number, boolean>>({});

    const normalizedUserId = userId ? String(userId) : "";
    const normalizedRouteId = id ? String(id) : "";
    const isSelfGuestBook = Boolean(normalizedRouteId && normalizedUserId && normalizedRouteId === normalizedUserId);

    useEffect(() => {
        if (!normalizedRouteId || isSelfGuestBook) {
            return;
        }

        let cancelled = false;

        void Promise.resolve().then(() => {
            if (!cancelled) {
                setLoading(true);
            }
        });

        getInfoByIdApi(normalizedRouteId)
            .then((response: { code?: number; data?: userInfoType; message?: string }) => {
                if (cancelled) {
                    return;
                }

                if (response?.code === 200) {
                    setOwnerInfo(response.data ?? null);
                    return;
                }

                throw new Error(response?.message || COMMON_TEXT.fetchUserInfoFailed);
            })
            .catch(() => {
                if (!cancelled) {
                    setOwnerInfo(null);
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [isSelfGuestBook, normalizedRouteId]);

    const resolvedOwnerInfo = isSelfGuestBook || !normalizedRouteId ? userInfo ?? null : ownerInfo;
    const boardOwnerId = getNumberValue(resolvedOwnerInfo?.userId ?? normalizedRouteId);
    const displayName = resolvedOwnerInfo?.nickname || resolvedOwnerInfo?.username || COMMON_TEXT.guestDisplayName;
    const boardTitle = `${displayName}${GUEST_BOOK_TEXT.titleSuffix}`;
    const draftLength = draft.length;
    const canSubmit = Boolean(draft.trim()) && draftLength <= GUEST_BOOK_TEXT.maxLength && !submitting && Boolean(boardOwnerId);

    const loadMessages = useCallback(async (page = DEFAULT_MESSAGE_PAGE, size = GUEST_BOOK_TEXT.pageSize) => {
        if (!boardOwnerId) {
            setMessagePageState(createEmptyPageResult<GuestBookMessage>(size));
            return;
        }

        setMessagesLoading(true);

        try {
            const response = await getGuestBookMessagesByPageApi(boardOwnerId, page - 1, size) as ApiResponse<unknown>;
            if (response?.code === 200) {
                setMessagePageState(normalizePageResult(response.data, page, size, normalizeMessageItem));
                return;
            }

            throw new Error(response?.message || GUEST_BOOK_TEXT.messageLoadFailed);
        } catch (error) {
            message.error(error instanceof Error ? error.message : GUEST_BOOK_TEXT.messageLoadFailed);
            setMessagePageState(createEmptyPageResult<GuestBookMessage>(size));
        } finally {
            setMessagesLoading(false);
        }
    }, [boardOwnerId]);

    useEffect(() => {
        void loadMessages();
    }, [boardOwnerId, loadMessages]);

    const boardMessages = useMemo(() => {
        return messagePageState.items;
    }, [messagePageState.items]);

    const updateMessageItem = useCallback((messageId: number, updater: (currentMessage: GuestBookMessage) => GuestBookMessage) => {
        setMessagePageState((currentState) => ({
            ...currentState,
            items: currentState.items.map((currentMessage) => (
                currentMessage.id === messageId ? updater(currentMessage) : currentMessage
            )),
        }));
    }, []);

    const updateDraft = (value: string) => {
        setDraft(value);
    };

    const updateReplyDraft = (messageId: number, value: string) => {
        setReplyDraftMap((currentMap) => ({
            ...currentMap,
            [messageId]: value,
        }));
    };

    const submitMessage = async () => {
        if (!canSubmit || !boardOwnerId) {
            return false;
        }

        setSubmitting(true);

        try {
            const response = await publishGuestBookMessageApi({
                boardOwnerId,
                content: draft.trim(),
            }) as ApiResponse<unknown>;

            if (response?.code !== 200) {
                throw new Error(response?.message || GUEST_BOOK_TEXT.publishFailed);
            }

            setDraft("");
            message.success(GUEST_BOOK_TEXT.publishSuccess);
            await loadMessages(DEFAULT_MESSAGE_PAGE, messagePageState.size || GUEST_BOOK_TEXT.pageSize);
            setReplyStateMap({});
            return true;
        } catch (error) {
            message.error(error instanceof Error ? error.message : GUEST_BOOK_TEXT.publishFailed);
            return false;
        } finally {
            setSubmitting(false);
        }
    };

    const loadReplies = async (messageId: number, page = DEFAULT_REPLY_PAGE, size = GUEST_BOOK_TEXT.replyPageSize) => {
        setReplyStateMap((currentMap) => {
            const currentState = currentMap[messageId];
            return {
                ...currentMap,
                [messageId]: {
                    ...(currentState ?? createEmptyPageResult<GuestBookReply>(size)),
                    loading: true,
                    expanded: true,
                    loaded: currentState?.loaded ?? false,
                },
            };
        });

        try {
            const response = await getMessagesReplyByPageApi(messageId, page - 1, size) as ApiResponse<unknown>;
            if (response?.code === 200) {
                const pageResult = normalizePageResult(response.data, page, size, normalizeReplyItem);
                setReplyStateMap((currentMap) => ({
                    ...currentMap,
                    [messageId]: {
                        ...pageResult,
                        loading: false,
                        expanded: true,
                        loaded: true,
                    },
                }));
                return;
            }

            throw new Error(response?.message || GUEST_BOOK_TEXT.replyLoadFailed);
        } catch (error) {
            message.error(error instanceof Error ? error.message : GUEST_BOOK_TEXT.replyLoadFailed);
            setReplyStateMap((currentMap) => {
                const currentState = currentMap[messageId];
                return {
                    ...currentMap,
                    [messageId]: {
                        ...(currentState ?? createEmptyPageResult<GuestBookReply>(size)),
                        loading: false,
                        expanded: true,
                        loaded: currentState?.loaded ?? false,
                    },
                };
            });
        }
    };

    const toggleMessageLike = async (messageId: number) => {
        const currentMessage = messagePageState.items.find((item) => item.id === messageId);

        if (!currentMessage || messageLikeLoadingMap[messageId]) {
            return;
        }

        setMessageLikeLoadingMap((currentMap) => ({
            ...currentMap,
            [messageId]: true,
        }));

        try {
            const response = currentMessage.likedByMe
                ? await setMessageUnlikedApi(messageId) as ApiResponse<unknown>
                : await setMessageLikedApi(messageId) as ApiResponse<unknown>;

            if (response?.code !== 200) {
                throw new Error(
                    response?.message || (currentMessage.likedByMe ? GUEST_BOOK_TEXT.unlikeFailed : GUEST_BOOK_TEXT.likeFailed)
                );
            }

            updateMessageItem(messageId, (message) => ({
                ...message,
                likedByMe: !message.likedByMe,
                likeCount: Math.max(0, message.likeCount + (message.likedByMe ? -1 : 1)),
            }));
        } catch (error) {
            message.error(
                error instanceof Error
                    ? error.message
                    : currentMessage.likedByMe
                        ? GUEST_BOOK_TEXT.unlikeFailed
                        : GUEST_BOOK_TEXT.likeFailed
            );
        } finally {
            setMessageLikeLoadingMap((currentMap) => ({
                ...currentMap,
                [messageId]: false,
            }));
        }
    };

    const toggleReplyComposer = async (messageId: number) => {
        const nextOpen = !replyComposerOpenMap[messageId];

        setReplyComposerOpenMap((currentMap) => ({
            ...currentMap,
            [messageId]: nextOpen,
        }));

        const currentMessage = messagePageState.items.find((item) => item.id === messageId);
        if (nextOpen && currentMessage && currentMessage.replyCount > 0 && !replyStateMap[messageId]?.loaded) {
            await loadReplies(messageId);
        }
    };

    const submitReply = async (messageId: number) => {
        const draftValue = replyDraftMap[messageId] ?? "";

        if (!boardOwnerId || !draftValue.trim() || replySubmittingMap[messageId]) {
            return false;
        }

        setReplySubmittingMap((currentMap) => ({
            ...currentMap,
            [messageId]: true,
        }));

        try {
            const response = await publishGuestBookMessageApi({
                boardOwnerId,
                parentId: messageId,
                content: draftValue.trim(),
            }) as ApiResponse<unknown>;

            if (response?.code !== 200) {
                throw new Error(response?.message || GUEST_BOOK_TEXT.replyPublishFailed);
            }

            setReplyDraftMap((currentMap) => ({
                ...currentMap,
                [messageId]: "",
            }));

            setReplyComposerOpenMap((currentMap) => ({
                ...currentMap,
                [messageId]: false,
            }));

            updateMessageItem(messageId, (currentMessage) => ({
                ...currentMessage,
                replyCount: currentMessage.replyCount + 1,
            }));

            message.success(GUEST_BOOK_TEXT.replyPublishSuccess);
            await loadReplies(messageId, DEFAULT_REPLY_PAGE, replyStateMap[messageId]?.size || GUEST_BOOK_TEXT.replyPageSize);
            return true;
        } catch (error) {
            message.error(error instanceof Error ? error.message : GUEST_BOOK_TEXT.replyPublishFailed);
            return false;
        } finally {
            setReplySubmittingMap((currentMap) => ({
                ...currentMap,
                [messageId]: false,
            }));
        }
    };

    const toggleReplies = async (messageId: number) => {
        const currentState = replyStateMap[messageId];

        if (currentState?.expanded) {
            setReplyStateMap((currentMap) => ({
                ...currentMap,
                [messageId]: {
                    ...currentState,
                    expanded: false,
                },
            }));
            return;
        }

        if (currentState?.loaded) {
            setReplyStateMap((currentMap) => ({
                ...currentMap,
                [messageId]: {
                    ...currentState,
                    expanded: true,
                },
            }));
            return;
        }

        await loadReplies(messageId);
    };

    const changeMessagePage = async (page: number, size: number) => {
        await loadMessages(page, size);
        setReplyStateMap({});
    };

    const changeReplyPage = async (messageId: number, page: number, size: number) => {
        await loadReplies(messageId, page, size);
    };

    const goBack = () => {
        if (normalizedRouteId) {
            navigate(`/user/${normalizedRouteId}`);
            return;
        }

        navigate("/");
    };

    return {
        displayName,
        boardTitle,
        subtitle: GUEST_BOOK_TEXT.subtitle,
        loading,
        draft,
        draftLength,
        maxLength: GUEST_BOOK_TEXT.maxLength,
        submitting,
        canSubmit,
        messagesLoading,
        messages: boardMessages,
        messagePage: messagePageState.page,
        messagePageSize: messagePageState.size,
        messageTotal: messagePageState.total,
        replyStateMap,
        messageLikeLoadingMap,
        replyDraftMap,
        replyComposerOpenMap,
        replySubmittingMap,
        currentUserAvatar: avatarSrc,
        updateDraft,
        updateReplyDraft,
        submitMessage,
        toggleMessageLike,
        toggleReplyComposer,
        submitReply,
        toggleReplies,
        changeMessagePage,
        changeReplyPage,
        goBack,
    };
};

export default useGuestBook;
