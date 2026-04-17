import { HOME_TEXT } from "@/constants";
import type { cardItemType } from "@/type";
import "./FriendsSpace.scss"
import {
    FriendspaceTitle
} from "./FriendsSpaceComponents";

const search_friends_space: cardItemType = {
    id: 3,
    component: "my-card",
    column: "right",
    order: 0,
    visible: true,
    props: {
        title: <FriendspaceTitle />,
        content: HOME_TEXT.card3Content,
        style: {},
    },
};

export default search_friends_space;
