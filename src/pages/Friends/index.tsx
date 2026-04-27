import useFriends from "@/hooks/useFriends";
import { CloseOutlined, LoadingOutlined, SearchOutlined, TeamOutlined, UserAddOutlined, UserOutlined } from "@ant-design/icons";
import { Avatar, Badge, Button, Empty, Input, Pagination, Spin, Tabs } from "antd";
import "./index.scss";

function Friends() {
    const {
        text,
        activeTab,
        draftKeyword,
        friendCount,
        requestCount,
        currentItems,
        currentLoading,
        currentPage,
        currentPageSize,
        currentTotal,
        requestActionLoadingMap,
        emptyDescription,
        handleKeywordChange,
        handleSearch,
        handleTabChange,
        handlePageChange,
        handleOpenUserSpace,
        handleAcceptRequest,
        handleRejectRequest,
    } = useFriends();

    const tabItems = [
        { key: "friends", label: `${text.friendsTab} (${friendCount})` },
        {
            key: "requests",
            label: (
                <Badge dot={requestCount > 0} offset={[6, 0]}>
                    {`${text.requestsTab} (${requestCount})`}
                </Badge>
            ),
        },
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
                                onChange={(event) => handleKeywordChange(event.target.value)}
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
                        <Spin spinning={currentLoading}>
                            {currentItems.length ? (
                                <>
                                    <div className="friends-page__list">
                                        {currentItems.map((item) => (
                                            <article
                                                key={item.userId}
                                                className="friends-page__card"
                                                role="button"
                                                tabIndex={0}
                                                onClick={() => handleOpenUserSpace(item.userId)}
                                                onKeyDown={(event) => {
                                                    if (event.key === "Enter" || event.key === " ") {
                                                        event.preventDefault();
                                                        handleOpenUserSpace(item.userId);
                                                    }
                                                }}
                                            >
                                                <Avatar
                                                    className="friends-page__card-avatar"
                                                    src={item.avatar || undefined}
                                                    size={52}
                                                    icon={!item.avatar ? <UserOutlined /> : undefined}
                                                >
                                                    {!item.avatar ? item.nickname.slice(0, 1).toUpperCase() : null}
                                                </Avatar>
                                                <div className="friends-page__card-content">
                                                    <div className="friends-page__card-header">
                                                        <div className="friends-page__card-title">
                                                            <strong>{item.nickname}</strong>
                                                            <span>@{item.username}</span>
                                                        </div>
                                                    </div>
                                                    <p>{item.summary}</p>
                                                </div>
                                                <div className="friends-page__card-actions">
                                                    {activeTab === "friends" ? (
                                                        <div className="friends-page__card-badge">
                                                            <TeamOutlined />
                                                        </div>
                                                    ) : (
                                                        <div className="friends-page__card-action-stack">
                                                            <button
                                                                type="button"
                                                                className="friends-page__card-badge friends-page__card-badge--button"
                                                                onClick={(event) => {
                                                                    event.stopPropagation();
                                                                    void handleAcceptRequest(item.userId);
                                                                }}
                                                                aria-label={text.acceptRequestLabel}
                                                                disabled={Boolean(requestActionLoadingMap[item.userId])}
                                                            >
                                                                {requestActionLoadingMap[item.userId] ? <LoadingOutlined /> : <UserAddOutlined />}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="friends-page__card-badge friends-page__card-badge--button friends-page__card-badge--danger"
                                                                onClick={(event) => {
                                                                    event.stopPropagation();
                                                                    void handleRejectRequest(item.userId);
                                                                }}
                                                                aria-label={text.rejectRequestLabel}
                                                                disabled={Boolean(requestActionLoadingMap[item.userId])}
                                                            >
                                                                {requestActionLoadingMap[item.userId] ? <LoadingOutlined /> : <CloseOutlined />}
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </article>
                                        ))}
                                    </div>

                                    {currentTotal > currentPageSize ? (
                                        <div className="friends-page__pagination">
                                            <Pagination
                                                current={currentPage}
                                                pageSize={currentPageSize}
                                                total={currentTotal}
                                                showSizeChanger={false}
                                                onChange={handlePageChange}
                                            />
                                        </div>
                                    ) : null}
                                </>
                            ) : (
                                <div className="friends-page__empty">
                                    <Empty description={emptyDescription} />
                                </div>
                            )}
                        </Spin>
                    </section>
                </div>
            </article>
        </section>
    );
}

export default Friends;
