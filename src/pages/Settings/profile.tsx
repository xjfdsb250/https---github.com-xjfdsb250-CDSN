import { Avatar, Button, Form, Input } from "antd";
import { UserOutlined } from "@ant-design/icons";
import { useEffect } from "react";
import useSettingsProfile from "@/hooks/useSettingsProfile";
import { PROFILE_TEXT } from "@/constants";
import "./profile.scss";
import type { updateProfileType } from "@/type";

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
                <div className="settings-tag">{PROFILE_TEXT.sectionTag}</div>
                <div className="settings-profile-topbar">
                    <Button onClick={goUserHome}>{PROFILE_TEXT.homeButton}</Button>
                </div>
            </div>
            <div className="settings-title">
                <h2>{PROFILE_TEXT.title}</h2>
                <p>{PROFILE_TEXT.description}</p>
            </div>

            <div className="settings-profile-preview">
                <div className="settings-profile-avatar-block">
                    <Avatar size={128} src={avatarSrc || undefined} icon={!avatarSrc ? <UserOutlined /> : undefined} />
                    <small>{PROFILE_TEXT.avatarHint}</small>
                </div>

                <div className="settings-profile-cards">
                    <div className="settings-profile-cards-top">
                        <span className="settings-profile-preview-title">{PROFILE_TEXT.previewTitle}</span>
                        <Button
                            type="primary"
                            disabled={!hasChanges || saving}
                            loading={saving}
                            onClick={() => form.submit()}
                        >
                            {PROFILE_TEXT.saveButton}
                        </Button>
                    </div>

                    <div className="settings-profile-grid">
                        {profileCards.map((item) => (
                            <div
                                key={item.label}
                                className={`settings-profile-grid-item${item.isWarning ? " is-warning" : ""}`}
                            >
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
                labelCol={{ flex: "100px" }}
                wrapperCol={{ flex: "1 1 0" }}
                colon={false}
                requiredMark={false}
                onFinish={onSubmit}
                autoComplete="off"
            >
                <div className="settings-profile-form-header">
                    <UserOutlined></UserOutlined>
                    <span>{PROFILE_TEXT.formHeader}</span>
                </div>

                <Form.Item
                    className="settings-profile-form-item"
                    label={PROFILE_TEXT.usernameLabel}
                    name="username"
                    rules={[{ required: true, whitespace: true, message: PROFILE_TEXT.usernameRequired }]}
                >
                    <Input placeholder={PROFILE_TEXT.usernamePlaceholder} />
                </Form.Item>

                <Form.Item
                    className="settings-profile-form-item"
                    label={PROFILE_TEXT.nicknameLabel}
                    name="nickname"
                    rules={[{ required: true, whitespace: true, message: PROFILE_TEXT.nicknameRequired }]}
                >
                    <Input placeholder={PROFILE_TEXT.nicknamePlaceholder} />
                </Form.Item>

                <Form.Item
                    className="settings-profile-form-item"
                    label={PROFILE_TEXT.emailLabel}
                    name="email"
                    rules={[{ type: "email", message: PROFILE_TEXT.emailInvalid }]}
                >
                    <Input placeholder={PROFILE_TEXT.emailPlaceholder} disabled />
                </Form.Item>
            </Form>
        </section>
    );
}

export default ProfileSetting;
