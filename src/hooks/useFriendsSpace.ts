import { followUserApi, searchUsersByPageApi, unfollowUserApi } from "@/apis";
import { FRIENDS_SPACE_PAGE_SIZE, FRIENDS_SPACE_TEXT } from "@/constants/friendsSpace";
import type {
    ApiResponse,
    FriendsSpaceActionType,
    FriendsSpaceRelation,
    FriendsSpaceSearchPageData,
    FriendsSpaceSearchRecord,
    FriendsSpaceUserItem,
} from "@/type";
import { useUserInfo } from "@/utils";
import { message } from "antd";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const normalizeNumber = (value: unknown) => {
    if (typeof value === "number" && Number.isFinite(value)) {
        return value;
    }

    if (typeof value === "string" && value.trim()) {
        const parsedValue = Number(value);
        return Number.isFinite(parsedValue) ? parsedValue : 0;
    }

    return 0;
};

const normalizeBoolean = (value: unknown) => {
    if (typeof value === "boolean") {
        return value;
    }

    if (typeof value === "string") {
        return value === "true" || value === "1";
    }

    if (typeof value === "number") {
        return value !== 0;
    }

    return false;
};

const resolveActionType = (item: FriendsSpaceUserItem): FriendsSpaceActionType => {
    if (item.isFriend) {
        return "mutual";
    }

    if (item.iFollow) {
        return "followed";
    }

    if (item.followsMe && !item.iFollow) {
        return "followBack";
    }

    return "follow";
};

const getFollowSuccessText = (item: FriendsSpaceUserItem) => {
    return item.followsMe ? FRIENDS_SPACE_TEXT.followBackSuccess : FRIENDS_SPACE_TEXT.followSuccess;
};

const getUnfollowSuccessText = () => {
    return FRIENDS_SPACE_TEXT.unfollowSuccess;
};

const normalizeUserItem = (record: FriendsSpaceSearchRecord) => {
    const user = record?.user;
    const userId = normalizeNumber(user?.userId);

    if (!userId) {
        return null;
    }

    return {
        userId,
        username: user?.username ?? "",
        nickname: user?.nickname || user?.username || FRIENDS_SPACE_TEXT.nicknameFallback,
        avatar: user?.avatar ?? "",
        originalCount: normalizeNumber(user?.originalCount),
        fansCount: normalizeNumber(user?.fansCount),
        followCount: normalizeNumber(user?.followCount),
        iFollow: normalizeBoolean(record?.iFollow),
        followsMe: normalizeBoolean(record?.followsMe),
        isFriend: normalizeBoolean(record?.isFriend),
    } satisfies FriendsSpaceUserItem;
};

const mergeRelationState = (
    item: FriendsSpaceUserItem,
    nextRelation: FriendsSpaceRelation | undefined,
    fallbackNextFollowState: boolean,
) => {
    const iFollow = nextRelation?.iFollow ?? fallbackNextFollowState;
    const followsMe = nextRelation?.followsMe ?? item.followsMe;
    const isFriend = nextRelation?.isFriend ?? (iFollow && followsMe);
    const fansCountDelta = Number(iFollow) - Number(item.iFollow);

    return {
        ...item,
        iFollow,
        followsMe,
        isFriend,
        fansCount: Math.max(0, item.fansCount + fansCountDelta),
    };
};

function useFriendsSpace() {
    const navigate = useNavigate();
    const { ifLogin, userId } = useUserInfo();
    const [draftKeyword, setDraftKeyword] = useState("");
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState<FriendsSpaceUserItem[]>([]);
    const [actionLoadingMap, setActionLoadingMap] = useState<Record<number, boolean>>({});
    const [actionTransitionMap, setActionTransitionMap] = useState<Record<number, boolean>>({});
    const searchKeywordRef = useRef("");
    const transitionTimeoutMapRef = useRef<Record<number, ReturnType<typeof setTimeout>>>({});

    const loadUsers = useCallback(async (nextKeyword: string) => {
        searchKeywordRef.current = nextKeyword;
        setLoading(true);

        try {
            const response = await searchUsersByPageApi(nextKeyword, 0, FRIENDS_SPACE_PAGE_SIZE) as ApiResponse<FriendsSpaceSearchPageData>;

            if (response?.code !== 200) {
                throw new Error(response?.message || FRIENDS_SPACE_TEXT.searchFailed);
            }

            const normalizedUsers = (response.data?.records ?? [])
                .map(normalizeUserItem)
                .filter((item): item is FriendsSpaceUserItem => item !== null)
                .filter((item) => item.userId !== userId);

            setUsers(normalizedUsers);
        } catch (error) {
            setUsers([]);
            message.error(error instanceof Error ? error.message : FRIENDS_SPACE_TEXT.searchFailed);
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        void loadUsers(searchKeywordRef.current);
    }, [ifLogin, loadUsers]);

    useEffect(() => {
        const transitionTimeoutMap = transitionTimeoutMapRef.current;

        return () => {
            Object.values(transitionTimeoutMap).forEach((timeoutId) => {
                clearTimeout(timeoutId);
            });
        };
    }, []);

    const triggerActionTransition = (targetUserId: number) => {
        const currentTimeoutId = transitionTimeoutMapRef.current[targetUserId];

        if (currentTimeoutId) {
            clearTimeout(currentTimeoutId);
        }

        setActionTransitionMap((currentMap) => ({
            ...currentMap,
            [targetUserId]: true,
        }));

        transitionTimeoutMapRef.current[targetUserId] = setTimeout(() => {
            setActionTransitionMap((currentMap) => ({
                ...currentMap,
                [targetUserId]: false,
            }));

            delete transitionTimeoutMapRef.current[targetUserId];
        }, 480);
    };

    const handleKeywordChange = (value: string) => {
        setDraftKeyword(value);
    };

    const handleSearch = async (nextKeyword?: string) => {
        const resolvedKeyword = (nextKeyword ?? draftKeyword).trim();
        await loadUsers(resolvedKeyword);
    };

    const handleToggleFollow = async (targetUserId: number) => {
        const currentItem = users.find((item) => item.userId === targetUserId);

        if (!currentItem || actionLoadingMap[targetUserId]) {
            return;
        }

        if (!ifLogin) {
            message.info(FRIENDS_SPACE_TEXT.loginRequired);
            window.dispatchEvent(new Event("open-login-modal"));
            return;
        }

        setActionLoadingMap((currentMap) => ({
            ...currentMap,
            [targetUserId]: true,
        }));

        try {
            const shouldUnfollow = currentItem.iFollow;
            const response = shouldUnfollow
                ? await unfollowUserApi(targetUserId) as ApiResponse<FriendsSpaceRelation>
                : await followUserApi(targetUserId) as ApiResponse<FriendsSpaceRelation>;

            if (response?.code !== 200) {
                throw new Error(response?.message || (shouldUnfollow ? FRIENDS_SPACE_TEXT.unfollowFailed : FRIENDS_SPACE_TEXT.followFailed));
            }

            let nextItem: FriendsSpaceUserItem | null = null;

            setUsers((currentUsers) => currentUsers.map((item) => {
                if (item.userId !== targetUserId) {
                    return item;
                }

                nextItem = mergeRelationState(item, response.data, !shouldUnfollow);
                return nextItem;
            }));

            if (nextItem) {
                triggerActionTransition(targetUserId);
                message.success(shouldUnfollow ? getUnfollowSuccessText() : getFollowSuccessText(nextItem));
            }
        } catch (error) {
            message.error(
                error instanceof Error
                    ? error.message
                    : currentItem.iFollow
                        ? FRIENDS_SPACE_TEXT.unfollowFailed
                        : FRIENDS_SPACE_TEXT.followFailed
            );
        } finally {
            setActionLoadingMap((currentMap) => ({
                ...currentMap,
                [targetUserId]: false,
            }));
        }
    };

    const handleOpenUserSpace = (targetUserId: number) => {
        navigate(`/user/${targetUserId}`);
    };

    const displayUsers = useMemo(() => {
        return users.map((item) => {
            const actionType = resolveActionType(item);

            return {
                ...item,
                actionType,
                actionLabel:
                    actionType === "mutual"
                        ? FRIENDS_SPACE_TEXT.actionMutual
                        : actionType === "followed"
                            ? FRIENDS_SPACE_TEXT.actionFollowed
                            : actionType === "followBack"
                                ? FRIENDS_SPACE_TEXT.actionFollowBack
                                : FRIENDS_SPACE_TEXT.actionFollow,
                actionDisabled: false,
                actionLoading: Boolean(actionLoadingMap[item.userId]),
                isTransitioning: Boolean(actionTransitionMap[item.userId]),
            };
        });
    }, [actionLoadingMap, actionTransitionMap, users]);

    return {
        text: FRIENDS_SPACE_TEXT,
        draftKeyword,
        loading,
        users: displayUsers,
        handleKeywordChange,
        handleSearch,
        handleOpenUserSpace,
        handleToggleFollow,
    };
}

export default useFriendsSpace;
