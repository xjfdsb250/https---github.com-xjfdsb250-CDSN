import { COMMON_TEXT, HOME_TEXT } from "@/constants";
import { useUserInfo } from "@/utils";
import { SettingTwoTone } from "@ant-design/icons";
import { Avatar } from "antd";
import { Link } from "react-router-dom";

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
    const { ifLogin } = useUserInfo();
    return ifLogin ? <span>{HOME_TEXT.workspaceContent}</span> : <></>;
}
