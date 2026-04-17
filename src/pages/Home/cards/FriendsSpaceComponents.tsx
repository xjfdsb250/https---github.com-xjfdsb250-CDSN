import { SmileTwoTone } from "@ant-design/icons";
import { HOME_TEXT } from "@/constants";

export function FriendspaceTitle() {
    return (
        <div style={{ display: "flex", alignItems: "center" }}>
            <SmileTwoTone />
            <span style={{ marginLeft: 8 }}>{HOME_TEXT.friendsSpaceTitle}</span>
        </div>
    );
}