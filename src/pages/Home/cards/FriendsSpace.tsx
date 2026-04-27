import type { cardItemType } from "@/type";
import { defineHomeCard } from "./registry";
import "./FriendsSpace.scss"
import {
    FriendsSpaceContent,
    FriendspaceTitle,
} from "./FriendsSpaceComponents";

const search_friends_space: cardItemType = defineHomeCard("friends-space", {
    classname: "friends-space-card",
    title: <FriendspaceTitle />,
    content: <FriendsSpaceContent />,
    style: {},
});

export default search_friends_space;
