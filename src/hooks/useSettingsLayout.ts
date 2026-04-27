import { API_BASE_URL, COMMON_TEXT, PROFILE_TEXT, SECURITY_TEXT, NOTIFICATION_TEXT } from "@/constants";
import useNotificationBadgeCount from "@/hooks/useNotificationBadgeCount";
import { useUserInfo } from "@/utils/modules/user";
import { Badge } from "antd";
import { createElement } from "react";
import { useLocation, useNavigate } from "react-router-dom";

function useSettingsLayout() {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { userInfo, nickname } = useUserInfo();
    const { notificationUnreadCount } = useNotificationBadgeCount();

    const displayName = nickname || COMMON_TEXT.guestDisplayName;
    const displayAccount = userInfo?.username || COMMON_TEXT.guestAccount;
    const avatarSrc = userInfo?.avatar ? `${API_BASE_URL}${userInfo.avatar}` : "";

    const selectedKey = pathname.split("/").pop() || "profile";
    const shouldShowNotificationMenuDot = selectedKey !== "notifications" && notificationUnreadCount > 0;

    const menuItems = [
        {
            key: "profile",
            label: PROFILE_TEXT.sectionTag
        },
        {
            key: "security",
            label: SECURITY_TEXT.sectionTag
        },
        {
            key: "notifications",
            label: shouldShowNotificationMenuDot
                ? createElement(Badge, { dot: true, offset: [8, 0] }, NOTIFICATION_TEXT.sectionTag)
                : NOTIFICATION_TEXT.sectionTag
        }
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
