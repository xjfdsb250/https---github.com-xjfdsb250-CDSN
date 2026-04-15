import { Avatar, Button, Form, Input } from "antd";
import { UserOutlined } from "@ant-design/icons";
import { useEffect } from "react";
import useSettingsProfile from "@/hooks/useSettingsProfile";
import "./profile.scss";
import type { updateProfileType } from "@/type";


const TEXT = {
    sectionTag: "\u57fa\u7840\u8d44\u6599\u533a",
    homeButton: "\u6211\u7684\u4e3b\u9875",
    title: "\u8d26\u6237\u57fa\u7840\u8d44\u6599",
    description: "\u5934\u50cf\u3001\u6635\u79f0\u3001\u90ae\u7bb1\u7b49\u5bf9\u5916\u5c55\u793a\u4fe1\u606f\u90fd\u4f1a\u96c6\u4e2d\u5728\u8fd9\u91cc\uff0c\u4fee\u6539\u540e\u53ef\u4ee5\u76f4\u63a5\u4fdd\u5b58\u3002",
    avatarHint: "\u63a8\u8350 JPG / PNG / WebP\uff0c\u5927\u5c0f\u4e0d\u8d85\u8fc7 5MB",
    previewTitle: "\u57fa\u7840\u8d44\u6599\u5c55\u793a\u9884\u89c8",
    saveButton: "\u4fdd\u5b58\u8d44\u6599\u4fee\u6539",
    formHeader: "\u57fa\u7840\u8d44\u6599\u8bbe\u7f6e",
    usernameLabel: "\u7528\u6237\u540d",
    usernameRequired: "\u8bf7\u8f93\u5165\u7528\u6237\u540d",
    usernamePlaceholder: "\u8bf7\u8f93\u5165\u7528\u6237\u540d",
    nicknameLabel: "\u6635\u79f0",
    nicknameRequired: "\u8bf7\u8f93\u5165\u6635\u79f0",
    nicknamePlaceholder: "\u8bf7\u8f93\u5165\u6635\u79f0",
    emailLabel: "\u90ae\u7bb1",
    emailInvalid: "\u8bf7\u8f93\u5165\u6b63\u786e\u7684\u90ae\u7bb1",
    emailPlaceholder: "\u8bf7\u8f93\u5165\u90ae\u7bb1",
};

function ProfileSetting() {
    const {
        avatarSrc,
        initialValues,
        buildProfileCards,
        checkHasChanges,
        saving,
        saveProfile,
        goUserHome,
    } = useSettingsProfile();

    const [form] = Form.useForm<updateProfileType>();
    const formValues = Form.useWatch([], form) as Partial<updateProfileType> | undefined;

    useEffect(() => {
        form.setFieldsValue(initialValues);
    }, [form, initialValues]);

    const hasChanges = checkHasChanges(formValues);
    const profileCards = buildProfileCards(formValues);

    const onSubmit = async (values: updateProfileType) => {
        await saveProfile(values);
    };

    return (
        <section className="settings-profile">
            <div className="settings-profile-top">
                <div className="settings-tag">{TEXT.sectionTag}</div>
                <div className="settings-profile-topbar">
                    <Button onClick={goUserHome}>{TEXT.homeButton}</Button>
                </div>
            </div>
            <div className="settings-title">
                <h2>{TEXT.title}</h2>
                <p>{TEXT.description}</p>
            </div>

            <div className="settings-profile-preview">
                <div className="settings-profile-avatar-block">
                    <Avatar size={128} src={avatarSrc || undefined} icon={!avatarSrc ? <UserOutlined /> : undefined} />
                    <small>{TEXT.avatarHint}</small>
                </div>

                <div className="settings-profile-cards">
                    <div className="settings-profile-cards-top">
                        <span className="settings-profile-preview-title">{TEXT.previewTitle}</span>
                        <Button
                            type="primary"
                            disabled={!hasChanges || saving}
                            loading={saving}
                            onClick={() => form.submit()}
                        >
                            {TEXT.saveButton}
                        </Button>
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

            <Form<updateProfileType>
                form={form}
                className="settings-profile-form"
                initialValues={initialValues}
                labelCol={{ flex: "90px" }}
                wrapperCol={{ flex: "1 1 0" }}
                colon={false}
                requiredMark={false}
                onFinish={onSubmit}
                autoComplete="off"
            >
                <div className="settings-profile-form-header">{TEXT.formHeader}</div>

                <Form.Item
                    className="settings-profile-form-item"
                    label={TEXT.usernameLabel}
                    name="username"
                    rules={[{ required: true, whitespace: true, message: TEXT.usernameRequired }]}
                >
                    <Input placeholder={TEXT.usernamePlaceholder} />
                </Form.Item>

                <Form.Item
                    className="settings-profile-form-item"
                    label={TEXT.nicknameLabel}
                    name="nickname"
                    rules={[{ required: true, whitespace: true, message: TEXT.nicknameRequired }]}
                >
                    <Input placeholder={TEXT.nicknamePlaceholder} />
                </Form.Item>

                <Form.Item
                    className="settings-profile-form-item"
                    label={TEXT.emailLabel}
                    name="email"
                    rules={[{ type: "email", message: TEXT.emailInvalid }]}
                >
                    <Input placeholder={TEXT.emailPlaceholder} disabled />
                </Form.Item>
            </Form>
        </section>
    );
}

export default ProfileSetting;
