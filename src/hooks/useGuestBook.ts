import {
    deleteGuestMessageApi,
    getGuestBookMessagesByPageApi,
    getMessagesReplyByPageApi,
    pinGuestMessageApi,
    publishGuestBookMessageApi,
    readAllBoardsByIdApi,
    setMessageLikedApi,
    setMessageUnlikedApi,
    unpinGuestMessageApi,
} from "@/apis";
import { getInfoByIdApi } from "@/apis/user";
import { API_BASE_URL, BOARD_NOTIFICATION_BADGE_CHANGE_EVENT, COMMON_TEXT, GUEST_BOOK_TEXT, NOTIFICATION_STREAM_EVENTS } from "@/constants";
import type { ApiResponse, GuestBookMessage, GuestBookPageResult, GuestBookReply, userInfoType } from "@/type";
import useNotificationStreamEvent, { parseNotificationStreamPayload } from "@/hooks/useNotificationStreamEvent";
import { formatDateTime, useUserInfo } from "@/utils";
import { message } from "antd";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

const getDateTimestamp = (value: unknown) => {
    if (value instanceof Date) {
        return value.getTime();
    }

    const rawValue = getStringValue(value);
    if (!rawValue) {
        return 0;
    }

    const parsedDate = new Date(rawValue);
    if (!Number.isNaN(parsedDate.getTime())) {
        return parsedDate.getTime();
    }

    const normalizedValue = rawValue.includes(" ") ? rawValue.replace(" ", "T") : rawValue;
    const fallbackDate = new Date(normalizedValue);

    return Number.isNaN(fallbackDate.getTime()) ? 0 : fallbackDate.getTime();
};

const resolveAuthorName = (record: UnknownRecord) => {

    return getStringValue(
        record.authorNickname
        ?? record.authorUsername
    ) || COMMON_TEXT.guestDisplayName;
};

const resolveAuthorAvatar = (record: UnknownRecord) => {

    return normalizeAvatarUrl(
        record.authorAvatar
    );
};

const normalizeMessageItem = (value: unknown): GuestBookMessage | null => {
    if (!isRecord(value)) {
        return null;
    }

    const nestedUser = isRecord(value.user) ? value.user : undefined;
    const id = getNumberValue(value.id ?? value.messageId);
    const createdAtValue = value.createdAt ?? value.createTime ?? value.gmtCreate ?? value.time;

    if (!id) {
        return null;
    }

    return {
        id,
        boardOwnerId: getNumberValue(value.boardOwnerId),
        authorId: getNumberValue(value.authorId ?? value.userId ?? nestedUser?.userId),
        authorName: resolveAuthorName(value),
        authorAvatar: resolveAuthorAvatar(value),
        parentId: getNumberValue(value.parentId ?? value.parent_id),
        rootId: getNumberValue(value.rootId ?? value.root_id),
        content: getStringValue(value.content ?? value.messageContent ?? value.message),
        pinned: getBooleanValue(value.pinned),
        createdAt: formatDisplayDateTime(createdAtValue),
        createdAtTimestamp: getDateTimestamp(createdAtValue),
        updatedAt: formatDisplayDateTime(value.updatedAt ?? value.updateTime ?? value.gmtModified),
        replyCount: getNumberValue(value.replyCount ?? value.replyTotal ?? value.replyNum ?? value.childrenCount) ?? 0,
        likeCount: getNumberValue(value.likeCount ?? value.likes ?? value.thumbsUpCount) ?? 0,
        likedByMe: getBooleanValue(value.likedByMe),
    };
};

const sortMessages = (items: GuestBookMessage[]) => {
    return [...items].sort((leftMessage, rightMessage) => (
        Number(rightMessage.pinned) - Number(leftMessage.pinned)
        || rightMessage.createdAtTimestamp - leftMessage.createdAtTimestamp
        || rightMessage.id - leftMessage.id
    ));
};

const normalizeReplyItem = (value: unknown): GuestBookReply | null => {
    if (!isRecord(value)) {
        return null;
    }

    const nestedUser = isRecord(value.user) ? value.user : undefined;
    const id = getNumberValue(value.id ?? value.replyId ?? value.messageId);

    if (!id) {
        return null;
    }

    const createdAtValue = value.createdAt ?? value.createTime ?? value.gmtCreate ?? value.time;

    return {
        id,
        boardOwnerId: getNumberValue(value.boardOwnerId),
        authorId: getNumberValue(value.authorId ?? value.userId ?? nestedUser?.userId),
        authorName: resolveAuthorName(value),
        replyToName: undefined,
        authorAvatar: resolveAuthorAvatar(value),
        parentId: getNumberValue(value.parentId ?? value.parent_id),
        rootId: getNumberValue(value.rootId ?? value.root_id),
        content: getStringValue(value.content ?? value.messageContent ?? value.message),
        pinned: getBooleanValue(value.pinned),
        createdAt: formatDisplayDateTime(createdAtValue),
        createdAtTimestamp: getDateTimestamp(createdAtValue),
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

const isCurrentBoardRequest = (
    currentBoardOwnerId: number | undefined,
    targetBoardOwnerId: number | undefined,
) => {
    return currentBoardOwnerId === targetBoardOwnerId;
};

const getStreamDataRecord = (event: MessageEvent<string>): unknown => {
    const payload = parseNotificationStreamPayload(event.data);

    if (!payload || typeof payload === "number") {
        return undefined;
    }

    return payload;
};

const resolveStreamBoardOwnerId = (event: MessageEvent<string>) => {
    const streamData = getStreamDataRecord(event);
    const streamRecord = isRecord(streamData) ? streamData : {};

    return getNumberValue(
        streamRecord.targetUserId
    );
};

const emitBoardNotificationBadgeCount = (count: number) => {
    window.dispatchEvent(new CustomEvent(BOARD_NOTIFICATION_BADGE_CHANGE_EVENT, {
        detail: {
            count,
        },
    }));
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
    const [messagePinLoadingMap, setMessagePinLoadingMap] = useState<Record<number, boolean>>({});
    const [messageDeleteLoadingMap, setMessageDeleteLoadingMap] = useState<Record<number, boolean>>({});
    const [replyDraftMap, setReplyDraftMap] = useState<Record<number, string>>({});
    const [replyComposerOpenMap, setReplyComposerOpenMap] = useState<Record<number, boolean>>({});
    const [replySubmittingMap, setReplySubmittingMap] = useState<Record<number, boolean>>({});
    const [replyLikeLoadingMap, setReplyLikeLoadingMap] = useState<Record<number, boolean>>({});
    const [nestedReplyDraftMap, setNestedReplyDraftMap] = useState<Record<number, string>>({});
    const [nestedReplyComposerOpenMap, setNestedReplyComposerOpenMap] = useState<Record<number, boolean>>({});
    const [nestedReplySubmittingMap, setNestedReplySubmittingMap] = useState<Record<number, boolean>>({});

    const normalizedUserId = userId ? String(userId) : "";
    const normalizedRouteId = id ? String(id) : "";
    const isSelfGuestBook = Boolean(normalizedRouteId && normalizedUserId && normalizedRouteId === normalizedUserId);
    const boardOwnerId = getNumberValue(normalizedRouteId || normalizedUserId);
    const currentBoardOwnerIdRef = useRef<number | undefined>(boardOwnerId);
    const messageRequestIdRef = useRef(0);
    const replyRequestIdMapRef = useRef<Record<number, number>>({});
    const messagePageStateRef = useRef(messagePageState);
    const replyStateMapRef = useRef(replyStateMap);

    currentBoardOwnerIdRef.current = boardOwnerId;
    messagePageStateRef.current = messagePageState;
    replyStateMapRef.current = replyStateMap;

    const resetGuestBookState = useCallback(() => {
        messageRequestIdRef.current += 1;
        replyRequestIdMapRef.current = {};
        setDraft("");
        setSubmitting(false);
        setMessagesLoading(false);
        setMessagePageState(createEmptyPageResult<GuestBookMessage>(GUEST_BOOK_TEXT.pageSize));
        setReplyStateMap({});
        setMessageLikeLoadingMap({});
        setMessagePinLoadingMap({});
        setMessageDeleteLoadingMap({});
        setReplyDraftMap({});
        setReplyComposerOpenMap({});
        setReplySubmittingMap({});
        setReplyLikeLoadingMap({});
        setNestedReplyDraftMap({});
        setNestedReplyComposerOpenMap({});
        setNestedReplySubmittingMap({});
    }, []);

    useEffect(() => {
        resetGuestBookState();
    }, [boardOwnerId, resetGuestBookState]);

    useEffect(() => {
        if (!normalizedRouteId || isSelfGuestBook) {
            setOwnerInfo(userInfo ?? null);
            setLoading(false);
            return;
        }

        let cancelled = false;

        setOwnerInfo(null);
        setLoading(true);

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
    }, [isSelfGuestBook, normalizedRouteId, userInfo]);

    const resolvedOwnerInfo = isSelfGuestBook || !normalizedRouteId ? userInfo ?? null : ownerInfo;
    const displayName = resolvedOwnerInfo?.nickname || resolvedOwnerInfo?.username || COMMON_TEXT.guestDisplayName;
    const boardTitle = `${displayName}${GUEST_BOOK_TEXT.titleSuffix}`;
    const draftLength = draft.length;
    const canSubmit = Boolean(draft.trim()) && draftLength <= GUEST_BOOK_TEXT.maxLength && !submitting && Boolean(boardOwnerId);
    const canManageMessages = Boolean(normalizedUserId) && (!normalizedRouteId || normalizedRouteId === normalizedUserId);
    const currentUserId = getNumberValue(normalizedUserId);
    const canDeleteMessage = useCallback((messageItem: GuestBookMessage) => {
        return canManageMessages || Boolean(currentUserId && messageItem.authorId === currentUserId);
    }, [canManageMessages, currentUserId]);
    const shouldMarkBoardNotificationsRead = Boolean(boardOwnerId && currentUserId && boardOwnerId === currentUserId);

    const markBoardNotificationsRead = useCallback(async (targetBoardOwnerId: number) => {
        try {
            const response = await readAllBoardsByIdApi(targetBoardOwnerId) as ApiResponse<unknown>;

            if (response?.code === 200) {
                emitBoardNotificationBadgeCount(0);
            }
        } catch {
            // Reading notifications is secondary to displaying the board.
        }
    }, []);

    const loadMessages = useCallback(async (
        page: number = DEFAULT_MESSAGE_PAGE,
        size: number = GUEST_BOOK_TEXT.pageSize,
    ) => {
        const targetBoardOwnerId = boardOwnerId;
        const requestId = messageRequestIdRef.current + 1;
        messageRequestIdRef.current = requestId;

        if (!targetBoardOwnerId) {
            setMessagePageState(createEmptyPageResult<GuestBookMessage>(size));
            return;
        }

        setMessagesLoading(true);

        try {
            const response = await getGuestBookMessagesByPageApi(targetBoardOwnerId, page - 1, size) as ApiResponse<unknown>;
            if (
                messageRequestIdRef.current !== requestId
                || !isCurrentBoardRequest(currentBoardOwnerIdRef.current, targetBoardOwnerId)
            ) {
                return;
            }

            if (response?.code === 200) {
                const pageResult = normalizePageResult(response.data, page, size, normalizeMessageItem);
                setMessagePageState({
                    ...pageResult,
                    items: sortMessages(pageResult.items),
                });

                if (shouldMarkBoardNotificationsRead) {
                    void markBoardNotificationsRead(targetBoardOwnerId);
                }

                return;
            }

            throw new Error(response?.message || GUEST_BOOK_TEXT.messageLoadFailed);
        } catch (error) {
            if (
                messageRequestIdRef.current !== requestId
                || !isCurrentBoardRequest(currentBoardOwnerIdRef.current, targetBoardOwnerId)
            ) {
                return;
            }

            message.error(error instanceof Error ? error.message : GUEST_BOOK_TEXT.messageLoadFailed);
            setMessagePageState(createEmptyPageResult<GuestBookMessage>(size));
        } finally {
            if (
                messageRequestIdRef.current === requestId
                && isCurrentBoardRequest(currentBoardOwnerIdRef.current, targetBoardOwnerId)
            ) {
                setMessagesLoading(false);
            }
        }
    }, [boardOwnerId, markBoardNotificationsRead, shouldMarkBoardNotificationsRead]);

    useEffect(() => {
        void loadMessages();
    }, [boardOwnerId, loadMessages]);

    const boardMessages = useMemo(() => {
        return messagePageState.items;
    }, [messagePageState.items]);

    const updateMessageItem = useCallback((messageId: number, updater: (currentMessage: GuestBookMessage) => GuestBookMessage) => {
        setMessagePageState((currentState) => ({
            ...currentState,
            items: sortMessages(currentState.items.map((currentMessage) => (
                currentMessage.id === messageId ? updater(currentMessage) : currentMessage
            ))),
        }));
    }, []);

    const updateReplyItem = useCallback((
        messageId: number,
        replyId: number,
        updater: (currentReply: GuestBookReply) => GuestBookReply,
    ) => {
        setReplyStateMap((currentMap) => {
            const currentState = currentMap[messageId];
            if (!currentState) {
                return currentMap;
            }

            return {
                ...currentMap,
                [messageId]: {
                    ...currentState,
                    items: currentState.items.map((currentReply) => (
                        currentReply.id === replyId ? updater(currentReply) : currentReply
                    )),
                },
            };
        });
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

    const updateNestedReplyDraft = (replyId: number, value: string) => {
        setNestedReplyDraftMap((currentMap) => ({
            ...currentMap,
            [replyId]: value,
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

    const loadReplies = useCallback(async (
        messageId: number,
        page: number = DEFAULT_REPLY_PAGE,
        size: number = GUEST_BOOK_TEXT.replyPageSize,
    ) => {
        const targetBoardOwnerId = boardOwnerId;
        const requestId = (replyRequestIdMapRef.current[messageId] ?? 0) + 1;
        replyRequestIdMapRef.current[messageId] = requestId;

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
            if (
                replyRequestIdMapRef.current[messageId] !== requestId
                || !isCurrentBoardRequest(currentBoardOwnerIdRef.current, targetBoardOwnerId)
            ) {
                return;
            }

            if (response?.code === 200) {
                const pageResult = normalizePageResult(response.data, page, size, normalizeReplyItem);
                const sortedReplies = [...pageResult.items].sort((leftReply, rightReply) => (
                    rightReply.createdAtTimestamp - leftReply.createdAtTimestamp || rightReply.id - leftReply.id
                ));

                setReplyStateMap((currentMap) => ({
                    ...currentMap,
                    [messageId]: {
                        ...pageResult,
                        items: sortedReplies,
                        loading: false,
                        expanded: true,
                        loaded: true,
                    },
                }));
                return;
            }

            throw new Error(response?.message || GUEST_BOOK_TEXT.replyLoadFailed);
        } catch (error) {
            if (
                replyRequestIdMapRef.current[messageId] !== requestId
                || !isCurrentBoardRequest(currentBoardOwnerIdRef.current, targetBoardOwnerId)
            ) {
                return;
            }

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
    }, [boardOwnerId]);

    const refreshVisibleGuestBookData = useCallback(async () => {
        const currentMessagePage = messagePageStateRef.current;
        const currentReplyStateMap = replyStateMapRef.current;

        await loadMessages(
            currentMessagePage.page || DEFAULT_MESSAGE_PAGE,
            currentMessagePage.size || GUEST_BOOK_TEXT.pageSize,
        );

        const expandedReplyRequests = Object.entries(currentReplyStateMap)
            .filter(([, replyState]) => replyState?.expanded)
            .map(([messageId, replyState]) => loadReplies(
                Number(messageId),
                replyState?.page || DEFAULT_REPLY_PAGE,
                replyState?.size || GUEST_BOOK_TEXT.replyPageSize,
            ));

        await Promise.all(expandedReplyRequests);
    }, [loadMessages, loadReplies]);

    const handleGuestBookStreamEvent = useCallback((event: MessageEvent<string>) => {
        const streamBoardOwnerId = resolveStreamBoardOwnerId(event);
        const currentBoardOwnerId = currentBoardOwnerIdRef.current;
        const fallbackSelfBoardOwnerId = getNumberValue(userId);
        const isCurrentBoardEvent = streamBoardOwnerId
            ? streamBoardOwnerId === currentBoardOwnerId
            : Boolean(currentBoardOwnerId && fallbackSelfBoardOwnerId && currentBoardOwnerId === fallbackSelfBoardOwnerId);

        if (!isCurrentBoardEvent) {
            return;
        }

        void refreshVisibleGuestBookData();
    }, [refreshVisibleGuestBookData, userId]);

    useNotificationStreamEvent(NOTIFICATION_STREAM_EVENTS.BOARD_MESSAGE_CREATED, handleGuestBookStreamEvent);
    useNotificationStreamEvent(NOTIFICATION_STREAM_EVENTS.BOARD_REPLY_CREATED, handleGuestBookStreamEvent);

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

    const toggleReplyLike = async (messageId: number, replyId: number) => {
        const currentReply = replyStateMap[messageId]?.items.find((item) => item.id === replyId);

        if (!currentReply || replyLikeLoadingMap[replyId]) {
            return;
        }

        setReplyLikeLoadingMap((currentMap) => ({
            ...currentMap,
            [replyId]: true,
        }));

        try {
            const response = currentReply.likedByMe
                ? await setMessageUnlikedApi(replyId) as ApiResponse<unknown>
                : await setMessageLikedApi(replyId) as ApiResponse<unknown>;

            if (response?.code !== 200) {
                throw new Error(
                    response?.message || (currentReply.likedByMe ? GUEST_BOOK_TEXT.replyUnlikeFailed : GUEST_BOOK_TEXT.replyLikeFailed)
                );
            }

            updateReplyItem(messageId, replyId, (reply) => ({
                ...reply,
                likedByMe: !reply.likedByMe,
                likeCount: Math.max(0, reply.likeCount + (reply.likedByMe ? -1 : 1)),
            }));
        } catch (error) {
            message.error(
                error instanceof Error
                    ? error.message
                    : currentReply.likedByMe
                        ? GUEST_BOOK_TEXT.replyUnlikeFailed
                        : GUEST_BOOK_TEXT.replyLikeFailed
            );
        } finally {
            setReplyLikeLoadingMap((currentMap) => ({
                ...currentMap,
                [replyId]: false,
            }));
        }
    };

    const toggleMessagePinned = async (messageId: number) => {
        const currentMessage = messagePageState.items.find((item) => item.id === messageId);

        if (!currentMessage || messagePinLoadingMap[messageId]) {
            return false;
        }

        setMessagePinLoadingMap((currentMap) => ({
            ...currentMap,
            [messageId]: true,
        }));

        try {
            const response = currentMessage.pinned
                ? await unpinGuestMessageApi(messageId) as ApiResponse<unknown>
                : await pinGuestMessageApi(messageId) as ApiResponse<unknown>;

            if (response?.code !== 200) {
                throw new Error(response?.message || (currentMessage.pinned ? GUEST_BOOK_TEXT.unpinFailed : GUEST_BOOK_TEXT.pinFailed));
            }

            updateMessageItem(messageId, (messageItem) => ({
                ...messageItem,
                pinned: !messageItem.pinned,
            }));
            return true;
        } catch (error) {
            message.error(error instanceof Error ? error.message : (currentMessage.pinned ? GUEST_BOOK_TEXT.unpinFailed : GUEST_BOOK_TEXT.pinFailed));
            return false;
        } finally {
            setMessagePinLoadingMap((currentMap) => ({
                ...currentMap,
                [messageId]: false,
            }));
        }
    };

    const deleteMessage = async (messageId: number) => {
        const currentMessage = messagePageState.items.find((item) => item.id === messageId);

        if (!currentMessage || messageDeleteLoadingMap[messageId]) {
            return false;
        }

        setMessageDeleteLoadingMap((currentMap) => ({
            ...currentMap,
            [messageId]: true,
        }));

        try {
            const response = await deleteGuestMessageApi(messageId) as ApiResponse<unknown>;

            if (response?.code !== 200) {
                throw new Error(response?.message || GUEST_BOOK_TEXT.deleteFailed);
            }

            const shouldFallbackPage = messagePageState.items.length === 1 && messagePageState.page > DEFAULT_MESSAGE_PAGE;

            if (shouldFallbackPage) {
                await loadMessages(messagePageState.page - 1, messagePageState.size || GUEST_BOOK_TEXT.pageSize);
            } else {
                setMessagePageState((currentState) => ({
                    ...currentState,
                    total: Math.max(0, currentState.total - 1),
                    items: currentState.items.filter((messageItem) => messageItem.id !== messageId),
                }));
            }

            setReplyStateMap((currentMap) => {
                const nextMap = { ...currentMap };
                delete nextMap[messageId];
                return nextMap;
            });

            setReplyDraftMap((currentMap) => {
                const nextMap = { ...currentMap };
                delete nextMap[messageId];
                return nextMap;
            });

            setReplyComposerOpenMap((currentMap) => {
                const nextMap = { ...currentMap };
                delete nextMap[messageId];
                return nextMap;
            });

            setReplySubmittingMap((currentMap) => {
                const nextMap = { ...currentMap };
                delete nextMap[messageId];
                return nextMap;
            });

            setMessageLikeLoadingMap((currentMap) => {
                const nextMap = { ...currentMap };
                delete nextMap[messageId];
                return nextMap;
            });

            message.success(GUEST_BOOK_TEXT.deleteSuccess);
            return true;
        } catch (error) {
            message.error(error instanceof Error ? error.message : GUEST_BOOK_TEXT.deleteFailed);
            return false;
        } finally {
            setMessageDeleteLoadingMap((currentMap) => {
                const nextMap = { ...currentMap };
                delete nextMap[messageId];
                return nextMap;
            });
        }
    };

    const toggleReplyComposer = async (messageId: number) => {
        const nextOpen = !replyComposerOpenMap[messageId];

        setReplyComposerOpenMap((currentMap) => {
            if (!nextOpen) {
                return {
                    ...currentMap,
                    [messageId]: false,
                };
            }

            return {
                [messageId]: true,
            };
        });

        const currentMessage = messagePageState.items.find((item) => item.id === messageId);
        if (nextOpen && currentMessage && currentMessage.replyCount > 0 && !replyStateMap[messageId]?.loaded) {
            await loadReplies(messageId);
        }
    };

    const toggleNestedReplyComposer = (replyId: number) => {
        setNestedReplyComposerOpenMap((currentMap) => {
            const nextOpen = !currentMap[replyId];

            if (!nextOpen) {
                return {
                    ...currentMap,
                    [replyId]: false,
                };
            }

            return {
                [replyId]: true,
            };
        });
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

    const submitNestedReply = async (messageId: number, parentReplyId: number) => {
        const draftValue = nestedReplyDraftMap[parentReplyId] ?? "";

        if (!boardOwnerId || !draftValue.trim() || nestedReplySubmittingMap[parentReplyId]) {
            return false;
        }

        setNestedReplySubmittingMap((currentMap) => ({
            ...currentMap,
            [parentReplyId]: true,
        }));

        try {
            const response = await publishGuestBookMessageApi({
                boardOwnerId,
                parentId: parentReplyId,
                content: draftValue.trim(),
            }) as ApiResponse<unknown>;

            if (response?.code !== 200) {
                throw new Error(response?.message || GUEST_BOOK_TEXT.replyPublishFailed);
            }

            setNestedReplyDraftMap((currentMap) => ({
                ...currentMap,
                [parentReplyId]: "",
            }));

            setNestedReplyComposerOpenMap((currentMap) => ({
                ...currentMap,
                [parentReplyId]: false,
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
            setNestedReplySubmittingMap((currentMap) => ({
                ...currentMap,
                [parentReplyId]: false,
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
        canManageMessages,
        canDeleteMessage,
        messages: boardMessages,
        messagePage: messagePageState.page,
        messagePageSize: messagePageState.size,
        messageTotal: messagePageState.total,
        replyStateMap,
        messageLikeLoadingMap,
        messagePinLoadingMap,
        messageDeleteLoadingMap,
        replyDraftMap,
        replyComposerOpenMap,
        replySubmittingMap,
        replyLikeLoadingMap,
        nestedReplyDraftMap,
        nestedReplyComposerOpenMap,
        nestedReplySubmittingMap,
        currentUserAvatar: avatarSrc,
        updateDraft,
        updateReplyDraft,
        updateNestedReplyDraft,
        submitMessage,
        toggleMessageLike,
        toggleMessagePinned,
        deleteMessage,
        toggleReplyLike,
        toggleReplyComposer,
        toggleNestedReplyComposer,
        submitReply,
        submitNestedReply,
        toggleReplies,
        changeMessagePage,
        changeReplyPage,
        goBack,
    };
};

export default useGuestBook;
