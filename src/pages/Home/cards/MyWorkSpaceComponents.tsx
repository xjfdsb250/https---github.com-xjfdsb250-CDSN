import { logoutApi } from "@/apis/user";
import {
    COMMON_TEXT,
    HOME_TEXT,
    LAYOUT_TEXT,
    NOTIFICATION_BADGE_OVERFLOW_COUNT,
    WORKSPACE_BOARD_BADGE_OVERFLOW_COUNT,
} from "@/constants";
import useBoardNotificationBadgeCount from "@/hooks/useBoardNotificationBadgeCount";
import useNotificationBadgeCount from "@/hooks/useNotificationBadgeCount";
import type { AppDispatch } from "@/store";
import { clearUserInfo } from "@/store/modules/user";
import { useUserInfo } from "@/utils";
import { BellOutlined, IdcardOutlined, LogoutOutlined, MessageOutlined, SettingTwoTone } from "@ant-design/icons";
import { Avatar, Badge, message } from "antd";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

export function WorkspaceMetaAvatar() {
    const { avatarSrc, ifLogin, userId } = useUserInfo();
    if (!ifLogin) {
        return <></>;
    }

    const userHomePath = `/user/${userId}`;

    return (
        <Link className="workspace-avatar-link" to={userHomePath} aria-label={HOME_TEXT.workspaceAvatarLinkLabel}>
            <Avatar
                className="workspace-avatar-image"
                src={avatarSrc || undefined}
                alt={COMMON_TEXT.avatarAlt}
                size={80}
            />
        </Link>
    );
}

export function WorkspaceMetaTitle() {
    const { nickname, ifLogin } = useUserInfo();
    return ifLogin
        ? <span className="workspace-meta-title-text">{nickname}</span>
        : <span className="workspace-meta-title-text">{HOME_TEXT.unlogin}</span>;
}

export function WorkspaceMetaDescription() {
    const { ifLogin } = useUserInfo();
    return ifLogin
        ? <span>{HOME_TEXT.workspaceWelcome}</span>
        : <span>{HOME_TEXT.workspaceLoginPrompt}</span>;
}

export function WorkspaceTitle() {
    return (
        <div style={{ display: "flex", alignItems: "center" }}>
            <SettingTwoTone />
            <span style={{ marginLeft: 8 }}>{HOME_TEXT.workspaceTitle}</span>
        </div>
    );
}

export function WorkspaceContent() {
    const { ifLogin, userId } = useUserInfo();
    const { boardNotificationCount } = useBoardNotificationBadgeCount();
    const { notificationUnreadCount } = useNotificationBadgeCount();
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    if (!ifLogin) {
        return <></>;
    }

    const workspaceActions = [
        {
            key: "profile",
            label: HOME_TEXT.workspaceProfileAction,
            icon: <IdcardOutlined />,
            to: "/user/settings/profile",
        },
        {
            key: "guestbook",
            label: HOME_TEXT.workspaceGuestBookAction,
            icon: <MessageOutlined />,
            to: `/user/guestbook/${userId}`,
        },
        {
            key: "notifications",
            label: HOME_TEXT.workspaceNotificationAction,
            icon: <BellOutlined />,
            to: "/user/settings/notifications",
        }
    ];

    const handleLogout = () => {
        logoutApi()
            .then(() => {
                dispatch(clearUserInfo());
                navigate("/");
            })
            .catch((error) => {
                message.error(error instanceof Error ? error.message : LAYOUT_TEXT.logoutFailed);
            });
    };

    return (
        <div className="workspace-action-grid">
            {workspaceActions.map((item) => (
                <Link key={item.key} className="workspace-action-link" to={item.to} aria-label={item.label}>
                    {item.key === "guestbook" ? (
                        <Badge
                            count={boardNotificationCount}
                            overflowCount={WORKSPACE_BOARD_BADGE_OVERFLOW_COUNT}
                            size="small"
                            offset={[-2, 2]}
                        >
                            <span className="workspace-action-icon">{item.icon}</span>
                        </Badge>
                    ) : item.key === "notifications" ? (
                        <Badge
                            count={notificationUnreadCount}
                            overflowCount={NOTIFICATION_BADGE_OVERFLOW_COUNT}
                            size="small"
                            offset={[-2, 2]}
                        >
                            <span className="workspace-action-icon">{item.icon}</span>
                        </Badge>
                    ) : (
                        <span className="workspace-action-icon">{item.icon}</span>
                    )}
                </Link>
            ))}
            <button
                type="button"
                className="workspace-action-link workspace-action-link--logout"
                onClick={handleLogout}
                aria-label={HOME_TEXT.workspaceLogoutAction}
            >
                <span className="workspace-action-icon"><LogoutOutlined /></span>
            </button>
        </div>
    );
}
