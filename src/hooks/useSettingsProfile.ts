import { message } from "antd";
import { useMemo, useState } from "react";
import { getUserInfo } from "@/utils/modules/user";
import { API_BASE_URL } from "@/constants";
import { useNavigate } from "react-router-dom";

function useSettingsProfile() {
    const { userInfo, nickname, userId } = getUserInfo();
    const navigate = useNavigate();

    const [currentNickname, setCurrentNickname] = useState(nickname || "");
    const [currentUsername, setCurrentUsername] = useState(userInfo?.username || "");

    const avatarSrc = userInfo?.avatar ? `${API_BASE_URL}${userInfo.avatar}` : "";
    const email = userInfo?.email || "";

    const profileCards = useMemo(
        () => [
            { label: "用户名", value: currentUsername || "--" },
            { label: "当前昵称", value: currentNickname || "--" },
            { label: "联系邮箱", value: email || "--" },
            { label: "资料状态", value: "已同步最新资料" },
        ],
        [currentNickname, email, currentUsername],
    );

    const saveProfile = () => {
        message.success("资料修改已保存（演示）");
    };

    const updateEmail = () => {
        message.info("修改邮箱功能开发中");
    };

    const goUserHome = () => {
        if (!userId) {
            return;
        }
        navigate(`/user/${userId}`);
    };

    return {
        avatarSrc,
        currentUsername,
        currentNickname,
        email,
        profileCards,
        setCurrentUsername,
        setCurrentNickname,
        saveProfile,
        updateEmail,
        goUserHome,
    };
}

export default useSettingsProfile;
