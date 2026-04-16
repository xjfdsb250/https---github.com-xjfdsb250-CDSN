import { API_BASE_URL } from "@/constants";
import type { RootState } from "@/store";
import { useSelector } from "react-redux";

export const useUserInfo = () => {
    const { userInfo } = useSelector((state: RootState) => state.user);
    const avatarSrc = userInfo?.avatar ? `${API_BASE_URL}${userInfo.avatar}` : "";
    const nickname = userInfo?.nickname || userInfo?.username;
    const userId = userInfo?.userId;

    const ifLogin = !!userInfo;
    return {
        avatarSrc,
        nickname,
        userId,
        ifLogin,
        userInfo
    };
};
