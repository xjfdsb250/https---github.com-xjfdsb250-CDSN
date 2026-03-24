import { getUserInfo } from "@/utils";
import type { cardItemType } from "@/type";

const WorkspaceMetaAvatar = () => {
    const { avatarSrc, ifLogin } = getUserInfo();
    return ifLogin ? <img
        src={avatarSrc || undefined}
        alt="avatar"
        style={{ width: 60, height: 60, borderRadius: "50%" }}
    /> : <></>;
};

const WorkspaceMetaTitle = () => {
    const { nickname, ifLogin } = getUserInfo();
    return ifLogin ? <span style={{ marginLeft: 8 }}>{nickname}</span> : <span style={{ marginLeft: 8 }}>未登录</span>;
}

const WorkspaceMetaDescription = () => {
    const { ifLogin } = getUserInfo();
    return ifLogin ? <span>欢迎回来！这是您的工作台。</span> : <span>请登录以查看您的工作台信息。</span>;
}

const WorkspaceTitle = () => {
    return <>
        <div style={{ display: "flex", alignItems: "center" }}>
            <span style={{ marginLeft: 8 }}>我的工作台</span>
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
