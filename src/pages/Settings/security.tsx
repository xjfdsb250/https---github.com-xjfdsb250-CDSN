import { Button, Input } from "antd";
import { LockOutlined, MobileOutlined } from "@ant-design/icons";
import useSettingsSecurity from "@/hooks/useSettingsSecurity";
import "./security.scss";

function SecuritySetting() {
    const {
        phone,
        isPhoneBound,
        oldPassword,
        newPassword,
        confirmPassword,
        setOldPassword,
        setNewPassword,
        setConfirmPassword,
        bindPhoneNow,
        changePassword,
    } = useSettingsSecurity();

    return (
        <section className="settings-security">
            <div className="settings-security-top">
                <div className="settings-tag">账号安全</div>
            </div>
            <div className="settings-title">
                <h2>安全与绑定</h2>
                <p>手机号绑定和密码管理放在单独区域，和资料展示设置彻底分开。</p>
            </div>

            <div className="settings-security-block">
                <div className="settings-security-block-title">
                    <MobileOutlined />
                    <span>手机号绑定</span>
                </div>

                <div className="settings-security-row between">
                    <div>
                        <strong>{isPhoneBound ? phone : "未绑定手机号"}</strong>
                        <p>绑定手机号后可使用社区发帖、聊天室和私信功能。</p>
                    </div>
                    <Button type="primary" onClick={bindPhoneNow} disabled>{isPhoneBound ? "更换绑定" : "立即绑定"}</Button>
                </div>
            </div>

            <div className="settings-security-block">
                <div className="settings-security-block-title">
                    <LockOutlined />
                    <span>修改密码</span>
                </div>

                <div className="settings-security-form-row">
                    <label>原密码</label>
                    <Input.Password value={oldPassword} onChange={(event) => setOldPassword(event.target.value)} placeholder="请输入原密码" />
                </div>
                <div className="settings-security-form-row">
                    <label>新密码</label>
                    <Input.Password value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="请输入新密码（至少6位）" />
                </div>
                <div className="settings-security-form-row">
                    <label>确认新密码</label>
                    <Input.Password value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="请再次输入新密码" />
                </div>

                <div className="settings-security-actions">
                    <Button type="primary" onClick={changePassword}>修改密码</Button>
                </div>
            </div>
        </section>
    );
}

export default SecuritySetting;
