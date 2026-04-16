import { getGuestMessagesNumApi } from "@/apis";
import { getInfoByIdApi } from "@/apis/user";
import { API_BASE_URL, COMMON_TEXT, USER_SPACE_TEXT } from "@/constants";
import type { userInfoType } from "@/type";
import { useUserInfo } from "@/utils/modules/user";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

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

const useUserSpace = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const { userId, userInfo } = useUserInfo();
    const [loading, setLoading] = useState(false);
    const [nowUserInfo, setNowUserInfo] = useState<userInfoType | null>(userInfo ?? null);
    const [guestMessageCount, setGuestMessageCount] = useState(0);

    const normalizedUserId = userId ? String(userId) : "";
    const normalizedRouteId = id ? String(id) : "";
    const isSelfSpace = Boolean(normalizedRouteId && normalizedUserId && normalizedRouteId === normalizedUserId);

    useEffect(() => {
        if (!id || isSelfSpace) {
            return;
        }

        let cancelled = false;

        void Promise.resolve().then(() => {
            if (!cancelled) {
                setLoading(true);
            }
        });

        getInfoByIdApi(id)
            .then((response: { code?: number; data?: userInfoType; message?: string }) => {
                if (cancelled) {
                    return;
                }
                if (response?.code === 200) {
                    setNowUserInfo(response.data ?? null);
                    return;
                }
                throw new Error(response?.message || COMMON_TEXT.fetchUserInfoFailed);
            })
            .catch(() => {
                if (!cancelled) {
                    setNowUserInfo(null);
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
    }, [id, isSelfSpace]);

    const resolvedUserInfo = !id || isSelfSpace ? userInfo ?? null : nowUserInfo;
    const resolvedProfileUserId = getNumberValue(resolvedUserInfo?.userId ?? normalizedRouteId);

    useEffect(() => {
        if (!resolvedProfileUserId) {
            return;
        }

        let cancelled = false;

        getGuestMessagesNumApi(resolvedProfileUserId)
            .then((response: { code?: number; data?: unknown }) => {
                if (cancelled || response?.code !== 200) {
                    return;
                }

                const rawData = response.data;
                const count =
                    getNumberValue(rawData)
                    ?? (rawData && typeof rawData === "object"
                        ? getNumberValue((rawData as Record<string, unknown>).count
                            ?? (rawData as Record<string, unknown>).total
                            ?? (rawData as Record<string, unknown>).messageCount)
                        : undefined)
                    ?? 0;

                setGuestMessageCount(count);
            })
            .catch(() => {
                if (!cancelled) {
                    setGuestMessageCount(0);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [resolvedProfileUserId]);

    const displayName = resolvedUserInfo?.nickname || resolvedUserInfo?.username || COMMON_TEXT.guestDisplayName;
    const displayAccount = resolvedUserInfo?.username || COMMON_TEXT.guestAccount;
    const avatarSrc = resolvedUserInfo?.avatar ? `${API_BASE_URL}${resolvedUserInfo.avatar}` : "";
    const userLevel = resolvedUserInfo?.level ?? 0;
    const originalCount = resolvedUserInfo?.originalCount ?? 0;

    const joinDate = useMemo(() => {
        const sourceValue = resolvedUserInfo?.createTime;
        if (!sourceValue) {
            return "--";
        }
        const date = new Date(sourceValue);
        if (Number.isNaN(date.getTime())) {
            return String(sourceValue).slice(0, 10);
        }
        return date.toISOString().slice(0, 10);
    }, [resolvedUserInfo]);

    const stats = [
        { label: USER_SPACE_TEXT.visitCount, value: resolvedUserInfo?.visitCount ?? 0 },
        { label: USER_SPACE_TEXT.original, value: resolvedUserInfo?.originalCount ?? 0 },
        { label: USER_SPACE_TEXT.fans, value: resolvedUserInfo?.fansCount ?? 0 },
        { label: USER_SPACE_TEXT.follow, value: resolvedUserInfo?.followCount ?? 0 },
    ];

    const goUserSetting = () => {
        navigate("/user/settings/profile");
    };

    const goGuestBook = () => {
        navigate(`/user/guestbook/${normalizedRouteId}`);
    };

    return {
        id: normalizedRouteId,
        userId: normalizedUserId,
        isSelfSpace,
        showSettingButton: isSelfSpace,
        loading,
        nowUserInfo: resolvedUserInfo,
        displayName,
        displayAccount,
        avatarSrc,
        joinDate,
        stats,
        userLevel,
        originalCount,
        guestMessageCount: resolvedProfileUserId ? guestMessageCount : 0,
        goUserSetting,
        goGuestBook,
    };
};

export default useUserSpace;
