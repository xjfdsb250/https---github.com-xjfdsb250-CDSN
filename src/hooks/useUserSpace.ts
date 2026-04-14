import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getInfoByIdApi } from "@/apis/user";
import { getUserInfo } from "@/utils/modules/user";
import { API_BASE_URL } from "@/constants";
import type { userInfoType } from "@/type";

const useUserSpace = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const { userId, userInfo } = getUserInfo();
    const [loading, setLoading] = useState(false);
    const [nowUserInfo, setNowUserInfo] = useState<userInfoType | null>(userInfo ?? null);

    const normalizedUserId = userId ? String(userId) : "";
    const normalizedRouteId = id ? String(id) : "";
    const isSelfSpace = Boolean(normalizedRouteId && normalizedUserId && normalizedRouteId === normalizedUserId);

    useEffect(() => {
        if (!id || isSelfSpace) {
            setNowUserInfo(userInfo ?? null);
            return;
        }

        setLoading(true);
        getInfoByIdApi(id)
            .then((response: any) => {
                if (response?.code === 200) {
                    setNowUserInfo(response.data);
                    return;
                }
                throw new Error(response?.message || "获取用户信息失败");
            })
            .catch(() => {
                setNowUserInfo(null);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [id, isSelfSpace, userInfo]);

    const displayName = nowUserInfo?.nickname || nowUserInfo?.username || "游客";
    const displayAccount = nowUserInfo?.username || "guest";
    const avatarSrc = nowUserInfo?.avatar ? `${API_BASE_URL}${nowUserInfo.avatar}` : "";
    const userLevel = nowUserInfo?.level ?? 0;
    const originalCount = nowUserInfo?.originalCount ?? 0;

    const joinDate = useMemo(() => {
        const sourceValue = nowUserInfo?.createTime;
        if (!sourceValue) {
            return "--";
        }
        const date = new Date(sourceValue);
        if (Number.isNaN(date.getTime())) {
            return String(sourceValue).slice(0, 10);
        }
        return date.toISOString().slice(0, 10);
    }, [nowUserInfo]);

    const stats = [
        { label: "总访问量", value: nowUserInfo?.visitCount ?? 0 },
        { label: "原创", value: nowUserInfo?.originalCount ?? 0 },
        { label: "粉丝", value: nowUserInfo?.fansCount ?? 0 },
        { label: "关注", value: nowUserInfo?.followCount ?? 0 },
    ];

    const goUserSetting = () => {
        navigate("/user/settings/profile");
    };

    return {
        id: normalizedRouteId,
        userId: normalizedUserId,
        isSelfSpace,
        showSettingButton: isSelfSpace,
        loading,
        nowUserInfo,
        displayName,
        displayAccount,
        avatarSrc,
        joinDate,
        stats,
        userLevel,
        originalCount,
        goUserSetting,
    };
};

export default useUserSpace;