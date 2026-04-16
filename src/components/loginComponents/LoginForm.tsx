import useLoginForm from "@/hooks/loginHooks/useLoginForm";
import { AUTH_TEXT } from "@/constants";
import type { loginByPasswordType, loginByEmailType } from "@/type";
import { Button, Form, Input } from "antd";

function LoginForm({
    onSuccess,
    isSubmitting,
}: {
    onSuccess: (values: loginByPasswordType | loginByEmailType) => void;
    isSubmitting: boolean;
}) {
    const {
        passwordForm,
        emailForm,
        method,
        canSendCode,
        isLoginDisabled,
        sendCodeText,
        handleSendCode,
        handleSwitchLoginMethod,
    } = useLoginForm(isSubmitting);

    return (
        <div className="login-content">
            <div className="login-tab">
                <div className={`login-tab-item ${method === "password" ? "active" : ""}`} onClick={handleSwitchLoginMethod}>
                    {AUTH_TEXT.loginTabPassword}
                </div>
                <div className="login-tab-split"></div>
                <div className={`login-tab-item ${method === "sms" ? "active" : ""}`} onClick={handleSwitchLoginMethod}>
                    {AUTH_TEXT.loginTabSms}
                </div>
            </div>
            <div className="login-pwd" style={{ display: method === "password" ? "block" : "none" }}>
                <Form form={passwordForm} style={{ width: "65%", margin: "0 auto" }} onFinish={onSuccess}>
                    <Form.Item<loginByPasswordType> className="login-first-input-item" name="username">
                        <Input prefix={<span>{AUTH_TEXT.accountPrefix}</span>} placeholder={AUTH_TEXT.accountPlaceholder} />
                    </Form.Item>

                    <Form.Item<loginByPasswordType> className="login-second-input-item" name="password">
                        <Input.Password prefix={<span>{AUTH_TEXT.passwordPrefix}</span>} placeholder={AUTH_TEXT.passwordPlaceholder} />
                    </Form.Item>
                    <Form.Item className="login-action-item">
                        <Button htmlType="button" onClick={handleSwitchLoginMethod}>
                            {AUTH_TEXT.registerButton}
                        </Button>
                        <Button type="primary" htmlType="submit" loading={isSubmitting} disabled={isLoginDisabled}>
                            {isSubmitting ? AUTH_TEXT.loginSubmitting : AUTH_TEXT.loginButton}
                        </Button>
                    </Form.Item>
                </Form>
            </div>
            <div className="login-sms" style={{ display: method === "sms" ? "block" : "none" }}>
                <Form form={emailForm} style={{ width: "65%", margin: "0 auto" }} onFinish={onSuccess}>
                    <Form.Item<loginByEmailType> className="login-first-input-item" name="email">
                        <Input prefix={<span>{AUTH_TEXT.emailPrefix}</span>} placeholder={AUTH_TEXT.emailPlaceholder} />
                    </Form.Item>

                    <Form.Item<loginByEmailType> className="login-second-input-item" name="code">
                        <Input
                            prefix={<span>{AUTH_TEXT.codePrefix}</span>}
                            placeholder={AUTH_TEXT.codePlaceholder}
                            suffix={
                                <Button
                                    type="link"
                                    className="login-send-code-btn"
                                    onClick={() => handleSendCode(emailForm.getFieldsValue())}
                                    disabled={!canSendCode}
                                >
                                    {sendCodeText}
                                </Button>
                            }
                        />
                    </Form.Item>
                    <Form.Item className="login-action-item">
                        <Button type="primary" htmlType="submit" loading={isSubmitting} disabled={isLoginDisabled}>
                            {isSubmitting ? AUTH_TEXT.loginSubmitting : AUTH_TEXT.loginOrRegisterButton}
                        </Button>
                    </Form.Item>
                </Form>
            </div>
        </div>
    );
}

export default LoginForm;
