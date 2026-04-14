import { Avatar, Button, Input } from "antd";
import { UserOutlined } from "@ant-design/icons";
import useSettingsProfile from "@/hooks/useSettingsProfile";
import "./profile.scss";

function ProfileSetting() {
    const {
        avatarSrc,
        currentUsername,
        currentNickname,
        email,
        profileCards,
        setCurrentUsername,
        setCurrentNickname,
        saveProfile,
        updateEmail,
        goUserHome,
    } = useSettingsProfile();

    return (
        <section className="settings-profile">
            <div className="settings-profile-top">
                <div className="settings-tag">基础资料区</div>
                <div className="settings-profile-topbar">
                    <Button onClick={goUserHome}>我的主页</Button>
                </div>
            </div>
            <div className="settings-title">
                <h2>账户基础资料</h2>
                <p>头像、昵称、邮箱等对外展示信息全部集中在这里，进入页面后先处理这一块。</p>
            </div>

            <div className="settings-profile-preview">
                <div className="settings-profile-avatar-block">
                    <Avatar size={128} src={avatarSrc || undefined} icon={!avatarSrc ? <UserOutlined /> : undefined} />
                    <small>推荐 JPG / PNG / WebP，大小不超过 5MB</small>
                </div>

                <div className="settings-profile-cards">
                    <div className="settings-profile-cards-top">
                        <span className="settings-profile-preview-title">基础资料展示预览</span>
                        <Button type="primary" onClick={saveProfile}>保存资料修改</Button>
                    </div>

                    <div className="settings-profile-grid">
                        {profileCards.map((item) => (
                            <div key={item.label} className="settings-profile-grid-item">
                                <span>{item.label}</span>
                                <strong>{item.value}</strong>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="settings-profile-form">
                <div className="settings-profile-form-header">基础资料设置</div>
                <div className="settings-profile-form-row">
                    <label>用户名</label>
                    <Input
                        value={currentUsername}
                        onChange={(event) => setCurrentUsername(event.target.value)}
                        placeholder="请输入用户名"
                    />
                </div>
                <div className="settings-profile-form-row">
                    <label>昵称</label>
                    <Input
                        value={currentNickname}
                        onChange={(event) => setCurrentNickname(event.target.value)}
                        placeholder="请输入昵称"
                    />
                </div>
                <div className="settings-profile-form-row">
                    <label>邮箱</label>
                    <Input value={email} disabled />
                    <Button onClick={updateEmail}>修改邮箱</Button>
                </div>
            </div>
        </section>
    );
}

export default ProfileSetting;
