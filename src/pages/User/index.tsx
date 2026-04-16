import { Button, Empty, Avatar, Tag } from "antd";
import { MessageOutlined } from "@ant-design/icons";
import "./index.scss";
import useUserSpace from "@/hooks/useUserSpace";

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


    return (<>
        <section className="user-page">
            <div className="user-profile-card">
                <div className="user-profile-cover" />
                <div className="user-profile-header">
                    <div className="user-avatar-wrap">
                        {avatarSrc ? (
                            <Avatar className="user-avatar" src={avatarSrc} alt="avatar" size={90} />
                        ) : (
                            <div className="user-avatar user-avatar-fallback">👤</div>
                        )}
                    </div>

                    <div className="user-right-action">
                        {showSettingButton ? (
                            <Button onClick={goUserSetting}>资料设置</Button>
                        ) : null}
                    </div>
                </div>
                <div className="user-profile-main">
                    <div className="user-name-row">
                        <h2>{displayName}</h2>
                        <Tag bordered={false}>Lv.{userLevel}</Tag>
                        <Tag color="red">原创 {originalCount}</Tag>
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

                    <div className="user-join-time">加入时间：{joinDate}</div>
                </div>
                <button type="button" className="user-message-board" onClick={goGuestBook}>
                    <MessageOutlined />
                    <span style={{ fontWeight: "bold" }}>留言板</span>
                    <span className="user-message-count">{guestMessageCount}</span>
                    <span style={{ fontWeight: "bold" }}>条</span>
                </button>
            </div>

            <div className="user-content">
                <Empty description={loading ? "正在加载用户空间..." : "该用户还没有发布文章"} />
            </div>
        </section >
    </>)
}

export default User;
