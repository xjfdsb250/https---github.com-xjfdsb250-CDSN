import { useLocation, useNavigate } from "react-router-dom";
import { getUserInfo } from "@/utils/modules/user";
import { API_BASE_URL } from "@/constants";

function useSettingsLayout() {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { userInfo, nickname } = getUserInfo();

    const displayName = nickname || "游客";
    const displayAccount = userInfo?.username || "guest";
    const avatarSrc = userInfo?.avatar ? `${API_BASE_URL}${userInfo.avatar}` : "";

    const selectedKey = pathname.includes("/security") ? "security" : "profile";

    const menuItems = [
        {
            key: "profile",
            label: "基础资料"
        },
        {
            key: "security",
            label: "账号安全"
        },
    ];

    const handleMenuChange = ({ key }: { key: string }) => {
        navigate(`/user/settings/${key}`);
    };

    return {
        displayName,
        displayAccount,
        avatarSrc,
        selectedKey,
        menuItems,
        handleMenuChange
    };
}

export default useSettingsLayout;
