import { Button, Form, Input } from "antd";
import { LockOutlined, MobileOutlined } from "@ant-design/icons";
import useSettingsSecurity from "@/hooks/useSettingsSecurity";
import { SECURITY_TEXT } from "@/constants";
import type { updatePasswordType } from "@/type";
import "./security.scss";

type SecurityFormValues = updatePasswordType & {
    confirmPassword: string;
};

function SecuritySetting() {
    const {
        phone,
        isPhoneBound,
        submitting,
        bindPhoneNow,
        changePassword,
    } = useSettingsSecurity();

    const [form] = Form.useForm<SecurityFormValues>();

    const onSubmit = async (values: SecurityFormValues) => {
        const success = await changePassword({
            oldPassword: values.oldPassword,
            newPassword: values.newPassword,
        });

        if (success) {
            form.resetFields();
        }
    };

    return (
        <section className="settings-security">
            <div className="settings-security-top">
                <div className="settings-tag">{SECURITY_TEXT.sectionTag}</div>
            </div>
            <div className="settings-title">
                <h2>{SECURITY_TEXT.title}</h2>
                <p>{SECURITY_TEXT.description}</p>
            </div>

            <div className="settings-security-block">
                <div className="settings-security-block-title">
                    <MobileOutlined />
                    <span>{SECURITY_TEXT.phoneBindTitle}</span>
                </div>

                <div className="settings-security-row between">
                    <div>
                        <strong>{isPhoneBound ? phone : SECURITY_TEXT.phoneUnbound}</strong>
                        <p>{SECURITY_TEXT.phoneHint}</p>
                    </div>
                    <Button type="primary" onClick={bindPhoneNow} disabled>
                        {isPhoneBound ? SECURITY_TEXT.phoneReplace : SECURITY_TEXT.phoneBindNow}
                    </Button>
                </div>
            </div>

            <div className="settings-security-block">
                <div className="settings-security-block-title">
                    <LockOutlined />
                    <span>{SECURITY_TEXT.passwordTitle}</span>
                </div>

                <Form<SecurityFormValues>
                    form={form}
                    className="settings-security-form"
                    labelCol={{ flex: "90px" }}
                    wrapperCol={{ flex: "1 1 0" }}
                    colon={false}
                    requiredMark={false}
                    onFinish={onSubmit}
                    autoComplete="off"
                >
                    <Form.Item
                        className="settings-security-form-item"
                        label={SECURITY_TEXT.oldPasswordLabel}
                        name="oldPassword"
                        rules={[{ required: true, whitespace: true, message: SECURITY_TEXT.oldPasswordRequired }]}
                    >
                        <Input.Password placeholder={SECURITY_TEXT.oldPasswordPlaceholder} />
                    </Form.Item>

                    <Form.Item
                        className="settings-security-form-item"
                        label={SECURITY_TEXT.newPasswordLabel}
                        name="newPassword"
                        rules={[
                            { required: true, whitespace: true, message: SECURITY_TEXT.newPasswordRequired },
                            { min: 6, message: SECURITY_TEXT.newPasswordMin },
                        ]}
                    >
                        <Input.Password placeholder={SECURITY_TEXT.newPasswordPlaceholder} />
                    </Form.Item>

                    <Form.Item
                        className="settings-security-form-item"
                        label={SECURITY_TEXT.confirmPasswordLabel}
                        name="confirmPassword"
                        dependencies={["newPassword"]}
                        rules={[
                            { required: true, whitespace: true, message: SECURITY_TEXT.confirmPasswordRequired },
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (!value || getFieldValue("newPassword") === value) {
                                        return Promise.resolve();
                                    }

                                    return Promise.reject(new Error(SECURITY_TEXT.confirmPasswordMismatch));
                                },
                            }),
                        ]}
                    >
                        <Input.Password placeholder={SECURITY_TEXT.confirmPasswordPlaceholder} />
                    </Form.Item>

                    <div className="settings-security-actions">
                        <Button type="primary" htmlType="submit" loading={submitting}>
                            {SECURITY_TEXT.submitButton}
                        </Button>
                    </div>
                </Form>
            </div>
        </section>
    );
}

export default SecuritySetting;
