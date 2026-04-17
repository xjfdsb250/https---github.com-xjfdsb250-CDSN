import { FRIENDS_MOCK_DATA, FRIENDS_TEXT } from "@/constants";
import type { FriendRecord, FriendTabKey } from "@/type";
import { useMemo, useState } from "react";

const matchesKeyword = (item: FriendRecord, keyword: string) => {
    if (!keyword) {
        return true;
    }

    const normalizedKeyword = keyword.trim().toLowerCase();
    if (!normalizedKeyword) {
        return true;
    }

    return [item.id, item.nickname, item.username]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(normalizedKeyword));
};

function useFriends() {
    const [activeTab, setActiveTab] = useState<FriendTabKey>("friends");
    const [draftKeyword, setDraftKeyword] = useState("");
    const [keyword, setKeyword] = useState("");

    const friendCount = FRIENDS_MOCK_DATA.friends.length;
    const requestCount = FRIENDS_MOCK_DATA.requests.length;

    const currentItems = useMemo(() => {
        const source = activeTab === "friends" ? FRIENDS_MOCK_DATA.friends : FRIENDS_MOCK_DATA.requests;
        return source.filter((item) => matchesKeyword(item, keyword));
    }, [activeTab, keyword]);

    const emptyDescription = activeTab === "friends"
        ? FRIENDS_TEXT.emptyFriends
        : FRIENDS_TEXT.emptyRequests;

    const handleSearch = () => {
        setKeyword(draftKeyword);
    };

    const handleTabChange = (key: string) => {
        setActiveTab(key as FriendTabKey);
    };

    return {
        text: FRIENDS_TEXT,
        activeTab,
        draftKeyword,
        friendCount,
        requestCount,
        currentItems,
        emptyDescription,
        setActiveTab,
        setDraftKeyword,
        handleSearch,
        handleTabChange,
    };
}

export default useFriends;
