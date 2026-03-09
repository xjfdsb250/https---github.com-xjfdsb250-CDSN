import "./style/LoginForm.scss";
import useLoginToggle from "@/hooks/useLoginToggle";
import { Form, Input, Button } from "antd";
import type { loginType } from "@/type";

function LoginForm({ onSuccess, isSubmitting }: { onSuccess: (values: loginType) => void; isSubmitting: boolean }) {
    const { method, toggleLoginMethod } = useLoginToggle();

    return (<>
        <div className="login-content">
            <div className="login-tab">
                <div className={`login-tab-item ${method === "password" ? "active" : ""}`} onClick={() => toggleLoginMethod()}>密码登录</div>
                <div className="login-tab-split"></div>
                <div className={`login-tab-item ${method === "sms" ? "active" : ""}`} onClick={() => toggleLoginMethod()}>短信登录</div>
            </div>
            <div className="login-pwd" style={{ display: method === "password" ? "block" : "none" }}>
                <Form
                    style={{ width: "65%", margin: "0 auto" }}
                    onFinish={onSuccess}
                >
                    <Form.Item<loginType>
                        className="login-first-input-item"
                        name="username"
                    >
                        <Input prefix={<span style={{ marginRight: 10 }}>账户</span>} placeholder="请输入账号" />
                    </Form.Item>

                    <Form.Item<loginType>
                        className="login-second-input-item"
                        name="password"
                    >
                        <Input.Password prefix={<span style={{ marginRight: 10 }}>密码</span>} placeholder="请输入密码" />
                    </Form.Item>
                    <Form.Item className="login-action-item">
                        <Button htmlType="button" onClick={() => toggleLoginMethod()}>
                            注册
                        </Button>
                        <Button type="primary" htmlType="submit" loading={isSubmitting} disabled={isSubmitting}>
                            {isSubmitting ? "登录中" : "登录"}
                        </Button>
                    </Form.Item>
                </Form>
            </div>
            <div className="login-sms" style={{ display: method === "sms" ? "block" : "none" }}>
                3
            </div>
        </div>
    </>
    );
}

export default LoginForm;