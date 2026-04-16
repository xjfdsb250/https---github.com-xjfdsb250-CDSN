import type { cardItemType } from "@/type";
import {
    WorkspaceContent,
    WorkspaceMetaAvatar,
    WorkspaceMetaDescription,
    WorkspaceMetaTitle,
    WorkspaceTitle,
} from "./MyWorkSpaceComponents";
import "./MyWorkSpace.scss";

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
