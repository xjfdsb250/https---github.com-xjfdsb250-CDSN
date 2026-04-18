import { API_BASE_URL, FRIENDS_SPACE_TEXT, HOME_TEXT } from "@/constants";
import useFriendsSpace from "@/hooks/useFriendsSpace";
import { CheckOutlined, PlusOutlined, SearchOutlined, SmileTwoTone, UserOutlined } from "@ant-design/icons";
import { Avatar, Button, Empty, Input, Skeleton } from "antd";

export function FriendspaceTitle() {
    return (
        <div style={{ display: "flex", alignItems: "center" }}>
            <SmileTwoTone />
            <span style={{ marginLeft: 8 }}>{HOME_TEXT.friendsSpaceTitle}</span>
        </div>
    );
}

const formatAvatar = (avatar: string) => {
    if (!avatar) {
        return "";
    }

    if (avatar.startsWith("http") || avatar.startsWith("blob:")) {
        return avatar;
    }

    return `${API_BASE_URL}${avatar}`;
};

function FriendsSpaceSkeleton() {
    return (
        <div className="friends-space__list">
            {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="friends-space__item friends-space__item--loading">
                    <Skeleton.Avatar active size={48} shape="circle" />
                    <div className="friends-space__item-main">
                        <Skeleton active title={{ width: "38%" }} paragraph={{ rows: 2, width: ["72%", "100%"] }} />
                    </div>
                </div>
            ))}
        </div>
    );
}

export function FriendsSpaceContent() {
    const {
        text,
        draftKeyword,
        loading,
        users,
        handleKeywordChange,
        handleSearch,
        handleOpenUserSpace,
        handleToggleFollow,
    } = useFriendsSpace();

    return (
        <div className="friends-space">
            <Input.Search
                value={draftKeyword}
                allowClear
                enterButton={text.searchButton}
                prefix={<SearchOutlined />}
                placeholder={text.searchPlaceholder}
                className="friends-space__search"
                onChange={(event) => handleKeywordChange(event.target.value)}
                onSearch={(value) => {
                    void handleSearch(value);
                }}
            />

            {loading ? <FriendsSpaceSkeleton /> : null}

            {!loading && users.length === 0 ? (
                <div className="friends-space__empty">
                    <Empty description={text.empty} />
                </div>
            ) : null}

            {!loading && users.length > 0 ? (
                <div className="friends-space__list">
                    {users.map((item) => (
                        <article
                            key={item.userId}
                            className={[
                                "friends-space__item",
                                `friends-space__item--${item.actionType}`,
                                item.isTransitioning ? "is-transitioning" : "",
                            ].filter(Boolean).join(" ")}
                            onClick={() => {
                                handleOpenUserSpace(item.userId);
                            }}
                        >
                            <Avatar
                                size={48}
                                src={formatAvatar(item.avatar) || undefined}
                                icon={!item.avatar ? <UserOutlined /> : undefined}
                                className="friends-space__avatar"
                            />

                            <div className="friends-space__item-main">
                                <div className="friends-space__item-header">
                                    <div className="friends-space__identity">
                                        <strong>{item.nickname || FRIENDS_SPACE_TEXT.nicknameFallback}</strong>
                                        <span>@{item.username}</span>
                                    </div>

                                    <Button
                                        type="text"
                                        size="small"
                                        disabled={item.actionDisabled}
                                        className={[
                                            "friends-space__action",
                                            `friends-space__action--${item.actionType}`,
                                            item.actionLoading ? "is-loading" : "",
                                        ].filter(Boolean).join(" ")}
                                        icon={
                                            item.actionType === "follow" || item.actionType === "followBack"
                                                ? <PlusOutlined />
                                                : <CheckOutlined />
                                        }
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            void handleToggleFollow(item.userId);
                                        }}
                                    >
                                        {item.actionLabel}
                                    </Button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            ) : null}
        </div>
    );
}
