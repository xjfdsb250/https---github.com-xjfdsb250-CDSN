import {
    followUserApi,
    getFriendsApi,
    getFriendsRequestsApi,
    setReadNotificationApi,
} from "@/apis";
import { API_BASE_URL, COMMON_TEXT, FRIENDS_TEXT } from "@/constants";
import type {
    ApiResponse,
    FriendRecord,
    FriendRequestItemData,
    FriendRequestSummaryData,
    FriendsPageData,
    FriendsSocialUserRecord,
    FriendTabKey,
    FriendTabPageState,
} from "@/type";
import { useUserInfo } from "@/utils";
import { message } from "antd";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const DEFAULT_PAGE = 1;
const createInitialPageState = (): FriendTabPageState => ({
    items: [],
    total: 0,
    page: DEFAULT_PAGE,
    size: FRIENDS_TEXT.pageSize,
    hasNext: false,
    loading: false,
    loaded: false,
});

const getStringValue = (value: unknown) => {
    if (typeof value === "string") {
        return value;
    }

    if (typeof value === "number") {
        return String(value);
    }

    return "";
};

const getNumberValue = (value: unknown) => {
    if (typeof value === "number" && Number.isFinite(value)) {
        return value;
    }

    if (typeof value === "string" && value.trim()) {
        const parsedValue = Number(value);
        return Number.isFinite(parsedValue) ? parsedValue : 0;
    }

    return 0;
};

const getBooleanValue = (value: unknown) => {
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

const normalizeAvatar = (value: unknown) => {
    const rawAvatar = getStringValue(value);

    if (!rawAvatar) {
        return "";
    }

    if (rawAvatar.startsWith("http") || rawAvatar.startsWith("blob:")) {
        return rawAvatar;
    }

    return `${API_BASE_URL}${rawAvatar}`;
};

const normalizePageNumber = (value: unknown) => {
    const page = getNumberValue(value);
    return page >= 0 ? page + 1 : DEFAULT_PAGE;
};

const resolveSummary = (record: FriendsSocialUserRecord, activeTab: FriendTabKey) => {
    const isFriend = getBooleanValue(record.isFriend);
    const iFollow = getBooleanValue(record.iFollow);
    const followsMe = getBooleanValue(record.followsMe);

    if (activeTab === "requests" && followsMe && !iFollow) {
        return FRIENDS_TEXT.requestSummary;
    }

    if (isFriend) {
        return FRIENDS_TEXT.friendSummary;
    }

    if (iFollow) {
        return FRIENDS_TEXT.followedSummary;
    }

    return FRIENDS_TEXT.emptySummary;
};

const normalizeFriendRecord = (
    record: FriendsSocialUserRecord,
    activeTab: FriendTabKey,
): FriendRecord | null => {
    const id = getNumberValue(record.userId);

    if (!id) {
        return null;
    }

    const username = getStringValue(record.username);
    const nickname = getStringValue(record.nickname) || username || COMMON_TEXT.guestDisplayName;

    return {
        id,
        nickname,
        username,
        summary: resolveSummary(record, activeTab),
        avatar: normalizeAvatar(record.avatar),
        notificationId: undefined,
        iFollow: getBooleanValue(record.iFollow),
        followsMe: getBooleanValue(record.followsMe),
        isFriend: getBooleanValue(record.isFriend),
    };
};

const normalizeFriendRequestRecord = (record: FriendRequestItemData): FriendRecord | null => {
    const normalizedRecord = normalizeFriendRecord(record, "requests");

    if (!normalizedRecord) {
        return null;
    }

    const notificationId = getNumberValue(record.notificationId);

    return {
        ...normalizedRecord,
        notificationId: notificationId || undefined,
    };
};

const normalizeFriendsPageState = (
    responseData: FriendsPageData | undefined,
    fallbackSize: number,
): FriendTabPageState => {
    const items = (responseData?.records ?? [])
        .map((record) => normalizeFriendRecord(record, "friends"))
        .filter((item): item is FriendRecord => item !== null);

    return {
        items,
        total: getNumberValue(responseData?.total),
        page: normalizePageNumber(responseData?.page),
        size: getNumberValue(responseData?.size) || fallbackSize,
        hasNext: getBooleanValue(responseData?.hasNext),
        loading: false,
        loaded: true,
    };
};

const normalizeRequestsPageState = (
    responseData: FriendRequestSummaryData | undefined,
    fallbackSize: number,
): FriendTabPageState => {
    const items = (responseData?.records ?? [])
        .map(normalizeFriendRequestRecord)
        .filter((item): item is FriendRecord => item !== null);

    return {
        items,
        total: getNumberValue(responseData?.count),
        page: normalizePageNumber(responseData?.page),
        size: getNumberValue(responseData?.size) || fallbackSize,
        hasNext: getBooleanValue(responseData?.hasNext),
        loading: false,
        loaded: true,
    };
};

const matchesKeyword = (item: FriendRecord, keyword: string) => {
    const normalizedKeyword = keyword.trim().toLowerCase();

    if (!normalizedKeyword) {
        return true;
    }

    return [String(item.id), item.nickname, item.username]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(normalizedKeyword));
};

function useFriends() {
    const navigate = useNavigate();
    const { userId } = useUserInfo();
    const [activeTab, setActiveTab] = useState<FriendTabKey>("friends");
    const [draftKeyword, setDraftKeyword] = useState("");
    const [keyword, setKeyword] = useState("");
    const [friendsState, setFriendsState] = useState<FriendTabPageState>(createInitialPageState);
    const [requestsState, setRequestsState] = useState<FriendTabPageState>(createInitialPageState);
    const [requestActionLoadingMap, setRequestActionLoadingMap] = useState<Record<number, boolean>>({});
    const friendsRequestIdRef = useRef(0);
    const requestsRequestIdRef = useRef(0);

    const resetPageData = useCallback(() => {
        friendsRequestIdRef.current += 1;
        requestsRequestIdRef.current += 1;
        setFriendsState(createInitialPageState());
        setRequestsState(createInitialPageState());
        setRequestActionLoadingMap({});
    }, []);

    const loadFriends = useCallback(async (page: number, size: number) => {
        const nextUserId = getNumberValue(userId);
        const requestId = friendsRequestIdRef.current + 1;
        friendsRequestIdRef.current = requestId;

        if (!nextUserId) {
            setFriendsState(createInitialPageState());
            return;
        }

        setFriendsState((currentState) => ({
            ...currentState,
            loading: true,
            page,
            size,
        }));

        try {
            const response = await getFriendsApi(nextUserId, page - 1, size) as ApiResponse<FriendsPageData>;

            if (friendsRequestIdRef.current !== requestId) {
                return;
            }

            if (response?.code !== 200) {
                throw new Error(response?.message || FRIENDS_TEXT.friendsLoadFailed);
            }

            setFriendsState(normalizeFriendsPageState(response.data, size));
        } catch (error) {
            if (friendsRequestIdRef.current !== requestId) {
                return;
            }

            setFriendsState((currentState) => ({
                ...currentState,
                items: [],
                total: 0,
                loading: false,
                loaded: true,
            }));
            message.error(error instanceof Error ? error.message : FRIENDS_TEXT.friendsLoadFailed);
        }
    }, [userId]);

    const loadRequests = useCallback(async (page: number, size: number) => {
        const nextUserId = getNumberValue(userId);
        const requestId = requestsRequestIdRef.current + 1;
        requestsRequestIdRef.current = requestId;

        if (!nextUserId) {
            setRequestsState(createInitialPageState());
            return;
        }

        setRequestsState((currentState) => ({
            ...currentState,
            loading: true,
            page,
            size,
        }));

        try {
            const response = await getFriendsRequestsApi(page - 1, size) as ApiResponse<FriendRequestSummaryData>;

            if (requestsRequestIdRef.current !== requestId) {
                return;
            }

            if (response?.code !== 200) {
                throw new Error(response?.message || FRIENDS_TEXT.requestsLoadFailed);
            }

            setRequestsState(normalizeRequestsPageState(response.data, size));
        } catch (error) {
            if (requestsRequestIdRef.current !== requestId) {
                return;
            }

            setRequestsState((currentState) => ({
                ...currentState,
                items: [],
                total: 0,
                loading: false,
                loaded: true,
            }));
            message.error(error instanceof Error ? error.message : FRIENDS_TEXT.requestsLoadFailed);
        }
    }, [userId]);

    useEffect(() => {
        setDraftKeyword("");
        setKeyword("");
        resetPageData();
    }, [resetPageData, userId]);

    useEffect(() => {
        void loadFriends(friendsState.page, friendsState.size);
    }, [friendsState.page, friendsState.size, loadFriends]);

    useEffect(() => {
        void loadRequests(requestsState.page, requestsState.size);
    }, [loadRequests, requestsState.page, requestsState.size]);

    const currentPageState = activeTab === "friends" ? friendsState : requestsState;
    const currentItems = useMemo(() => {
        return currentPageState.items.filter((item) => matchesKeyword(item, keyword));
    }, [currentPageState.items, keyword]);

    const emptyDescription = keyword
        ? activeTab === "friends"
            ? FRIENDS_TEXT.emptySearchFriends
            : FRIENDS_TEXT.emptySearchRequests
        : activeTab === "friends"
            ? FRIENDS_TEXT.emptyFriends
            : FRIENDS_TEXT.emptyRequests;

    const handleSearch = () => {
        setKeyword(draftKeyword.trim());
    };

    const handleTabChange = (nextTabKey: string) => {
        setActiveTab(nextTabKey as FriendTabKey);
    };

    const handleKeywordChange = (value: string) => {
        setDraftKeyword(value);
        if (!value.trim() && keyword) {
            setKeyword("");
        }
    };

    const handlePageChange = (page: number, size: number) => {
        if (activeTab === "friends") {
            setFriendsState((currentState) => ({
                ...currentState,
                page,
                size,
            }));
            return;
        }

        setRequestsState((currentState) => ({
            ...currentState,
            page,
            size,
        }));
    };

    const handleOpenUserSpace = (targetUserId: number) => {
        navigate(`/user/${targetUserId}`);
    };

    const reloadRequestRelatedData = useCallback(async (removedRequestId: number) => {
        const nextRequestPage = requestsState.items.length === 1 && requestsState.page > DEFAULT_PAGE
            ? requestsState.page - 1
            : requestsState.page;

        await Promise.all([
            loadFriends(friendsState.page, friendsState.size),
            loadRequests(nextRequestPage, requestsState.size),
        ]);

        setRequestActionLoadingMap((currentMap) => {
            const nextMap = { ...currentMap };
            delete nextMap[removedRequestId];
            return nextMap;
        });
    }, [friendsState.page, friendsState.size, loadFriends, loadRequests, requestsState.items.length, requestsState.page, requestsState.size]);

    const handleAcceptRequest = async (friendId: number) => {
        const targetRequest = requestsState.items.find((item) => item.id === friendId);
        const notificationId = getNumberValue(targetRequest?.notificationId);

        if (!targetRequest || requestActionLoadingMap[friendId]) {
            return;
        }

        if (!notificationId) {
            message.error(FRIENDS_TEXT.requestActionUnavailable);
            return;
        }

        setRequestActionLoadingMap((currentMap) => ({
            ...currentMap,
            [friendId]: true,
        }));

        try {
            const followResponse = await followUserApi(friendId) as ApiResponse<unknown>;

            if (followResponse?.code !== 200) {
                throw new Error(followResponse?.message || FRIENDS_TEXT.requestAcceptFailed);
            }

            const readResponse = await setReadNotificationApi(notificationId) as ApiResponse<unknown>;

            if (readResponse?.code !== 200) {
                throw new Error(readResponse?.message || FRIENDS_TEXT.requestReadFailed);
            }

            message.success(FRIENDS_TEXT.requestAcceptSuccess);
            await reloadRequestRelatedData(friendId);
        } catch (error) {
            setRequestActionLoadingMap((currentMap) => {
                const nextMap = { ...currentMap };
                delete nextMap[friendId];
                return nextMap;
            });
            message.error(error instanceof Error ? error.message : FRIENDS_TEXT.requestAcceptFailed);
        }
    };

    const handleRejectRequest = async (friendId: number) => {
        const targetRequest = requestsState.items.find((item) => item.id === friendId);
        const notificationId = getNumberValue(targetRequest?.notificationId);

        if (!targetRequest || requestActionLoadingMap[friendId]) {
            return;
        }

        if (!notificationId) {
            message.error(FRIENDS_TEXT.requestActionUnavailable);
            return;
        }

        setRequestActionLoadingMap((currentMap) => ({
            ...currentMap,
            [friendId]: true,
        }));

        try {
            const readResponse = await setReadNotificationApi(notificationId) as ApiResponse<unknown>;

            if (readResponse?.code !== 200) {
                throw new Error(readResponse?.message || FRIENDS_TEXT.requestReadFailed);
            }

            message.success(FRIENDS_TEXT.requestRejectSuccess);
            await reloadRequestRelatedData(friendId);
        } catch (error) {
            setRequestActionLoadingMap((currentMap) => {
                const nextMap = { ...currentMap };
                delete nextMap[friendId];
                return nextMap;
            });
            message.error(error instanceof Error ? error.message : FRIENDS_TEXT.requestRejectFailed);
        }
    };

    return {
        text: FRIENDS_TEXT,
        activeTab,
        draftKeyword,
        friendCount: friendsState.total,
        requestCount: requestsState.total,
        currentItems,
        currentLoading: currentPageState.loading,
        currentPage: currentPageState.page,
        currentPageSize: currentPageState.size,
        currentTotal: currentPageState.total,
        requestActionLoadingMap,
        emptyDescription,
        handleKeywordChange,
        handleSearch,
        handleTabChange,
        handlePageChange,
        handleOpenUserSpace,
        handleAcceptRequest,
        handleRejectRequest,
    };
}

export default useFriends;
