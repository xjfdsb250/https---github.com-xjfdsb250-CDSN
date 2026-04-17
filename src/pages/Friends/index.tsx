import useFriends from "@/hooks/useFriends";
import { SearchOutlined, TeamOutlined, UserAddOutlined, UserOutlined } from "@ant-design/icons";
import { Avatar, Button, Empty, Input, Tabs } from "antd";
import "./index.scss";

function Friends() {
    const {
        text,
        activeTab,
        draftKeyword,
        friendCount,
        requestCount,
        currentItems,
        emptyDescription,
        setDraftKeyword,
        handleSearch,
        handleTabChange,
    } = useFriends();

    const tabItems = [
        { key: "friends", label: text.friendsTab },
        { key: "requests", label: text.requestsTab },
    ];

    return (
        <section className="friends-page">
            <article className="friends-page__shell">
                <div className="friends-page__cover" />

                <div className="friends-page__body">
                    <header className="friends-page__header">
                        <div className="friends-page__header-copy">
                            <h1>{text.title}</h1>
                            <p>{text.subtitle}</p>
                        </div>

                        <div className="friends-page__stats">
                            <div className="friends-page__stat">
                                <span className="friends-page__stat-value">{friendCount}</span>
                                <span className="friends-page__stat-label">{text.friendCountLabel}</span>
                            </div>
                            <div className="friends-page__stat">
                                <span className="friends-page__stat-value">{requestCount}</span>
                                <span className="friends-page__stat-label">{text.requestCountLabel}</span>
                            </div>
                        </div>
                    </header>

                    <section className="friends-page__toolbar">
                        <div className="friends-page__search">
                            <Input
                                value={draftKeyword}
                                onChange={(event) => setDraftKeyword(event.target.value)}
                                onPressEnter={handleSearch}
                                placeholder={text.searchPlaceholder}
                                prefix={<SearchOutlined />}
                                allowClear
                            />
                            <Button type="default" onClick={handleSearch}>
                                {text.searchButton}
                            </Button>
                            <span className="friends-page__search-hint">{text.searchHint}</span>
                        </div>
                    </section>

                    <Tabs
                        className="friends-page__tabs"
                        activeKey={activeTab}
                        items={tabItems}
                        onChange={handleTabChange}
                    />

                    <section className="friends-page__panel">
                        {currentItems.length ? (
                            <div className="friends-page__list">
                                {currentItems.map((item) => (
                                    <article key={item.id} className="friends-page__card">
                                        <Avatar
                                            className="friends-page__card-avatar"
                                            src={item.avatar}
                                            size={52}
                                            icon={!item.avatar ? <UserOutlined /> : undefined}
                                        >
                                            {!item.avatar ? item.nickname.slice(0, 1).toUpperCase() : null}
                                        </Avatar>
                                        <div className="friends-page__card-content">
                                            <div className="friends-page__card-title">
                                                <strong>{item.nickname}</strong>
                                                <span>@{item.username}</span>
                                            </div>
                                            <p>{item.summary || text.emptySummary}</p>
                                        </div>
                                        <div className="friends-page__card-badge">
                                            {activeTab === "friends" ? <TeamOutlined /> : <UserAddOutlined />}
                                        </div>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <div className="friends-page__empty">
                                <Empty description={emptyDescription} />
                            </div>
                        )}
                    </section>
                </div>
            </article>
        </section>
    );
}

export default Friends;
