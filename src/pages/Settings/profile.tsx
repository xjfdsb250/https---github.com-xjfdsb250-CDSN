import { Avatar, Button, Form, Input, Modal, Spin, Tabs } from "antd";
import { PlusOutlined, UserOutlined } from "@ant-design/icons";
import { useEffect, useRef, type ChangeEvent } from "react";
import useSettingsProfile from "@/hooks/useSettingsProfile";
import { PROFILE_TEXT } from "@/constants";
import "./profile.scss";
import type { updateProfileType } from "@/type";

function ProfileSetting() {
    const {
        avatarSrc,
        currentAvatarPath,
        initialValues,
        buildProfileCards,
        checkHasChanges,
        saving,
        saveProfile,
        isAvatarModalOpen,
        avatarTabKey,
        defaultAvatarPaths,
        historyAvatarPaths,
        avatarLoading,
        avatarSubmitting,
        selectedAvatar,
        openAvatarModal,
        closeAvatarModal,
        changeAvatarTab,
        selectDefaultAvatar,
        selectHistoryAvatar,
        selectLocalAvatarFile,
        applySelectedAvatar,
        goUserHome,
        buildAvatarUrl,
    } = useSettingsProfile();

    const [form] = Form.useForm<updateProfileType>();
    const uploadInputRef = useRef<HTMLInputElement | null>(null);
    const formValues = Form.useWatch([], form) as Partial<updateProfileType> | undefined;

    useEffect(() => {
        form.setFieldsValue(initialValues);
    }, [form, initialValues]);

    const hasChanges = checkHasChanges(formValues);
    const profileCards = buildProfileCards(formValues);
    const avatarPreviewSrc = selectedAvatar?.previewUrl || avatarSrc;

    const onSubmit = async (values: updateProfileType) => {
        await saveProfile(values);
    };

    const onPickLocalAvatar = () => {
        uploadInputRef.current?.click();
    };

    const onLocalFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const [file] = event.target.files || [];
        selectLocalAvatarFile(file);
        event.target.value = "";
    };

    const avatarTabItems = [
        {
            key: "default",
            label: PROFILE_TEXT.avatarDefaultTab,
            children: (
                <div className="settings-avatar-grid">
                    {defaultAvatarPaths.map((path) => (
                        <button
                            key={path}
                            type="button"
                            className={`settings-avatar-option${selectedAvatar?.source === "default" && selectedAvatar.path === path ? " is-selected" : ""}${currentAvatarPath === path ? " is-current" : ""}`}
                            onClick={() => selectDefaultAvatar(path)}
                        >
                            <img src={buildAvatarUrl(path)} alt={PROFILE_TEXT.avatarDefaultTab} />
                        </button>
                    ))}
                    {!defaultAvatarPaths.length && <div className="settings-avatar-empty">{PROFILE_TEXT.avatarDefaultEmpty}</div>}
                </div>
            ),
        },
        {
            key: "history",
            label: PROFILE_TEXT.avatarHistoryTab,
            children: (
                <div className="settings-avatar-grid">
                    <button
                        type="button"
                        className={`settings-avatar-option settings-avatar-upload-entry${selectedAvatar?.source === "upload" ? " is-selected" : ""}`}
                        onClick={onPickLocalAvatar}
                    >
                        <strong>{PROFILE_TEXT.avatarUploadTile}</strong>
                        <small>{PROFILE_TEXT.avatarUploadHint}</small>
                    </button>

                    {historyAvatarPaths.map((path) => (
                        <button
                            key={path}
                            type="button"
                            className={`settings-avatar-option${selectedAvatar?.source === "history" && selectedAvatar.path === path ? " is-selected" : ""}${currentAvatarPath === path ? " is-current" : ""}`}
                            onClick={() => selectHistoryAvatar(path)}
                        >
                            <img src={buildAvatarUrl(path)} alt={PROFILE_TEXT.avatarHistoryTab} />
                        </button>
                    ))}

                    {!historyAvatarPaths.length && <div className="settings-avatar-empty">{PROFILE_TEXT.avatarHistoryEmpty}</div>}
                </div>
            ),
        },
    ];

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
                <div className="settings-profile-avatar-block" onClick={openAvatarModal}>
                    <Avatar size={100} src={avatarSrc || undefined} icon={!avatarSrc ? <UserOutlined /> : undefined} />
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
                    <UserOutlined />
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

            <Modal
                className="settings-avatar-modal"
                open={isAvatarModalOpen}
                title={PROFILE_TEXT.avatarModalTitle}
                onCancel={closeAvatarModal}
                width={920}
                footer={[
                    <Button key="cancel" onClick={closeAvatarModal}>
                        {PROFILE_TEXT.avatarCancelButton}
                    </Button>,
                    <Button key="confirm" type="primary" loading={avatarSubmitting} onClick={applySelectedAvatar}>
                        {PROFILE_TEXT.avatarUseButton}
                    </Button>,
                ]}
            >
                <div className="settings-avatar-modal-body">
                    <div className="settings-avatar-modal-left">
                        <input
                            ref={uploadInputRef}
                            className="settings-avatar-file-input"
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/gif"
                            onChange={onLocalFileChange}
                        />

                        <Spin spinning={avatarLoading}>
                            <Tabs activeKey={avatarTabKey} items={avatarTabItems} onChange={changeAvatarTab} />
                        </Spin>
                    </div>

                    <div className="settings-avatar-modal-right">
                        <div className="settings-avatar-preview-title">{PROFILE_TEXT.avatarPreviewTitle}</div>
                        <p className="settings-avatar-preview-hint">{PROFILE_TEXT.avatarPreviewHint}</p>

                        <div className="settings-avatar-preview-panel">
                            {avatarPreviewSrc ? (
                                <img src={avatarPreviewSrc} alt={PROFILE_TEXT.avatarPreviewTitle} />
                            ) : (
                                <div className="settings-avatar-preview-empty">
                                    <PlusOutlined />
                                    <span>{PROFILE_TEXT.avatarPreviewEmpty}</span>
                                </div>
                            )}
                        </div>

                        <div className="settings-avatar-preview-current">
                            <span>{PROFILE_TEXT.avatarCurrentLabel}</span>
                            <Avatar size={72} src={avatarPreviewSrc || undefined} icon={!avatarPreviewSrc ? <UserOutlined /> : undefined} />
                        </div>
                    </div>
                </div>
            </Modal>
        </section>
    );
}

export default ProfileSetting;
