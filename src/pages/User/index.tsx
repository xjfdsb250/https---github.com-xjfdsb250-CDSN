import { MessageOutlined } from "@ant-design/icons";
import { Avatar, Button, Empty, Tag } from "antd";
import { COMMON_TEXT, USER_SPACE_TEXT } from "@/constants";
import useUserSpace from "@/hooks/useUserSpace";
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
        userLevel,
        originalCount,
        guestMessageCount,
        goUserSetting,
        goGuestBook,
    } = useUserSpace();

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
                <Empty description={loading ? USER_SPACE_TEXT.loadingDescription : USER_SPACE_TEXT.emptyDescription} />
            </div>
        </section>
    );
}

export default User;
