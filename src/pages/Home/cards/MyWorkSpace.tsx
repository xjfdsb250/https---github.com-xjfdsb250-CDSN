import type { cardItemType } from "@/type";
import { defineHomeCard } from "./registry";
import {
    WorkspaceContent,
    WorkspaceMetaAvatar,
    WorkspaceMetaDescription,
    WorkspaceMetaTitle,
    WorkspaceTitle,
} from "./MyWorkSpaceComponents";
import "./MyWorkSpace.scss";

const my_workspace: cardItemType = defineHomeCard("workspace", {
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
});

export default my_workspace;
