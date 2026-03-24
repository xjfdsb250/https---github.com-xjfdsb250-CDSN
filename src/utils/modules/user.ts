import { useSelector } from "react-redux";
import { apiBase } from "@/apis";

export const getUserInfo = () => {
    const { userInfo } = useSelector((state: any) => state.user);
    const avatarSrc = userInfo?.avatar ? `${apiBase}${userInfo.avatar}` : "";
    const nickname = userInfo?.nickname || userInfo?.username;

    const ifLogin = !!userInfo;
    return {
        avatarSrc,
        nickname,
        ifLogin
    };
}