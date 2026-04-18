import type { cardItemType } from "@/type";
import "./FriendsSpace.scss"
import {
    FriendsSpaceContent,
    FriendspaceTitle,
} from "./FriendsSpaceComponents";

const search_friends_space: cardItemType = {
    id: 3,
    component: "my-card",
    column: "right",
    order: 0,
    visible: true,
    props: {
        classname: "friends-space-card",
        title: <FriendspaceTitle />,
        content: <FriendsSpaceContent />,
        style: {},
    },
};

export default search_friends_space;
