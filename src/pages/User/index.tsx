import { MessageOutlined } from "@ant-design/icons";
import { Avatar, Button, Tag } from "antd";
import { COMMON_TEXT, USER_SPACE_TEXT } from "@/constants";
import UserSpaceArticleList from "@/components/article/UserSpaceArticleList";
import useUserSpace from "@/hooks/useUserSpace";
import useUserSpaceArticles from "@/hooks/useUserSpaceArticles";
import "./index.scss";

function User() {
    const {
        loading,
        displayName,
        displayAccount,
        avatarSrc,
        joinDate,
        stats,
        showSettingButton,
        isSelfSpace,
        profileUserId,
        userLevel,
        originalCount,
        guestMessageCount,
        goUserSetting,
        goGuestBook,
    } = useUserSpace();
    const {
        mode,
        articles,
        isLoading: isArticleLoading,
        page,
        pageSize,
        total,
        emptyDescription,
        handleModeChange,
        handlePageChange,
        handleArticleClick,
    } = useUserSpaceArticles({
        profileUserId,
        isSelfSpace,
    });

    return (
        <section className="user-page">
            <div className="user-profile-card">
                <div className="user-profile-cover" />
                <div className="user-profile-header">
                    <div className="user-avatar-wrap">
                        {avatarSrc ? (
                            <Avatar className="user-avatar" src={avatarSrc} alt={COMMON_TEXT.avatarAlt} size={90} />
                        ) : (
                            <div className="user-avatar user-avatar-fallback">U</div>
                        )}
                    </div>

                    <div className="user-right-action">
                        {showSettingButton ? (
                            <Button onClick={goUserSetting}>{USER_SPACE_TEXT.settingsButton}</Button>
                        ) : null}
                    </div>
                </div>

                <div className="user-profile-main">
                    <div className="user-name-row">
                        <h2>{displayName}</h2>
                        <Tag bordered={false}>Lv.{userLevel}</Tag>
                        <Tag color="red">{USER_SPACE_TEXT.original} {originalCount}</Tag>
                    </div>

                    <div className="user-account">@{displayAccount}</div>

                    <div className="user-stat-row">
                        {stats.map((item) => (
                            <div key={item.label} className="user-stat-item">
                                <span>{item.label}</span>
                                <strong>{item.value}</strong>
                            </div>
                        ))}
                    </div>

                    <div className="user-join-time">{USER_SPACE_TEXT.joinDateLabel}{joinDate}</div>
                </div>

                <button type="button" className="user-message-board" onClick={goGuestBook}>
                    <MessageOutlined />
                    <span className="user-message-board__label">{USER_SPACE_TEXT.messageBoard}</span>
                    <span className="user-message-count">{guestMessageCount}</span>
                    <span className="user-message-board__label">{USER_SPACE_TEXT.messageCountUnit}</span>
                </button>
            </div>

            <div className="user-content">
                <UserSpaceArticleList
                    isSelfSpace={isSelfSpace}
                    mode={mode}
                    articles={articles}
                    loading={loading || isArticleLoading}
                    page={page}
                    pageSize={pageSize}
                    total={total}
                    emptyDescription={emptyDescription}
                    onModeChange={handleModeChange}
                    onPageChange={handlePageChange}
                    onArticleClick={handleArticleClick}
                />
            </div>
        </section>
    );
}

export default User;
