import { useSelector } from "react-redux";
import { API_BASE_URL } from "@/constants";

export const getUserInfo = () => {
    const { userInfo } = useSelector((state: any) => state.user);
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
}