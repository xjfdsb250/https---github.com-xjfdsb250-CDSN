import { getUserInfo } from "@/utils";
import type { cardItemType } from "@/type";
import { UNLOGIN, WORK_SPACE_TITLE } from "@/constants";
import "./MyWorkSpace.scss";
import { SettingTwoTone } from "@ant-design/icons";
import { Link } from "react-router-dom";

const WorkspaceMetaAvatar = () => {
    const { avatarSrc, ifLogin, userId } = getUserInfo();
    if (!ifLogin) {
        return <></>;
    }

    const userHomePath = `/user/${userId}`;

    return (
        <Link className="workspace-avatar-link" to={userHomePath} aria-label="进入个人空间">
            <img
                className="workspace-avatar-image"
                src={avatarSrc || undefined}
                alt="avatar"
            />
        </Link>
    );
};

const WorkspaceMetaTitle = () => {
    const { nickname, ifLogin } = getUserInfo();
    return ifLogin
        ? <span className="workspace-meta-title-text" style={{ marginLeft: 8 }}>{nickname}</span>
        : <span className="workspace-meta-title-text" style={{ marginLeft: 8 }}>{UNLOGIN}</span>;
}

const WorkspaceMetaDescription = () => {
    const { ifLogin } = getUserInfo();
    return ifLogin ? <span>欢迎回来！这是您的工作台。</span> : <span>请登录以查看您的工作台信息。</span>;
}

const WorkspaceTitle = () => {
    return <>
        <div style={{ display: "flex", alignItems: "center" }}>
            <SettingTwoTone />
            <span style={{ marginLeft: 8 }}>{WORK_SPACE_TITLE}</span>
        </div>
    </>;
};

const WorkspaceContent = () => {
    const { ifLogin } = getUserInfo();
    return ifLogin ? <span>这是您的工作台内容，您可以在这里查看和管理您的项目、任务和活动。</span> : <></>;
}


const my_workspace: cardItemType = {
    id: 0,
    component: "my-card",
    column: "left",
    order: 0,
    visible: true,
    props: {
        classname: "workspace",
        title: <WorkspaceTitle />,
        content: <WorkspaceContent />,
        style: {},
        meta: {
            title: <WorkspaceMetaTitle />,
            description: <WorkspaceMetaDescription />,
            avatar: <WorkspaceMetaAvatar />,
            style: { marginBottom: 5 },
        },
    },
};

export default my_workspace;
