import { Form, Input, Button } from "antd";
import type { loginByPasswordType, loginByEmailType } from "@/type";
import useLoginForm from "@/hooks/loginHooks/useLoginForm";

function LoginForm({ onSuccess, isSubmitting }: { onSuccess: (values: loginByPasswordType | loginByEmailType) => void; isSubmitting: boolean }) {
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

    return (<>
        <div className="login-content">
            <div className="login-tab">
                <div className={`login-tab-item ${method === "password" ? "active" : ""}`} onClick={handleSwitchLoginMethod}>密码登录</div>
                <div className="login-tab-split"></div>
                <div className={`login-tab-item ${method === "sms" ? "active" : ""}`} onClick={handleSwitchLoginMethod}>短信登录</div>
            </div>
            <div className="login-pwd" style={{ display: method === "password" ? "block" : "none" }}>
                <Form
                    form={passwordForm}
                    style={{ width: "65%", margin: "0 auto" }}
                    onFinish={onSuccess}
                >
                    <Form.Item<loginByPasswordType>
                        className="login-first-input-item"
                        name="username"
                    >
                        <Input prefix={<span>账户</span>} placeholder="请输入账号" />
                    </Form.Item>

                    <Form.Item<loginByPasswordType>
                        className="login-second-input-item"
                        name="password"
                    >
                        <Input.Password prefix={<span>密码</span>} placeholder="请输入密码" />
                    </Form.Item>
                    <Form.Item className="login-action-item">
                        <Button htmlType="button" onClick={handleSwitchLoginMethod}>
                            注册
                        </Button>
                        <Button type="primary" htmlType="submit" loading={isSubmitting} disabled={isLoginDisabled}>
                            {isSubmitting ? "登录中" : "登录"}
                        </Button>
                    </Form.Item>
                </Form>
            </div>
            <div className="login-sms" style={{ display: method === "sms" ? "block" : "none" }}>
                <Form
                    form={emailForm}
                    style={{ width: "65%", margin: "0 auto" }}
                    onFinish={onSuccess}
                >
                    <Form.Item<loginByEmailType>
                        className="login-first-input-item"
                        name="email"
                    >
                        <Input prefix={<span>邮箱</span>} placeholder="请输入邮箱" />
                    </Form.Item>

                    <Form.Item<loginByEmailType>
                        className="login-second-input-item"
                        name="code"
                    >
                        <Input
                            prefix={<span>验证码</span>}
                            placeholder="请输入验证码"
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
                            {isSubmitting ? "登录中" : "登录/注册"}
                        </Button>
                    </Form.Item>
                </Form>
            </div>
        </div>
    </>
    );
}

export default LoginForm;