import useLoginToggle from "@/hooks/loginHooks/useLoginToggle";
import { useEffect, useState } from "react";
import { Form, message } from "antd";
import type { loginType } from "@/type";
import { sendSms } from "@/store/modules/user";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function useLoginForm(isSubmitting: boolean) {
    const { method, toggleLoginMethod } = useLoginToggle();
    const [form] = Form.useForm<loginType>();
    const username = Form.useWatch("username", form);
    const password = Form.useWatch("password", form);
    const sms = Form.useWatch("sms", form);
    const [countdown, setCountdown] = useState(0);
    const [hasSentCode, setHasSentCode] = useState(false);

    const email = username?.trim() || "";
    const isEmailValid = EMAIL_REGEX.test(email);
    const canSendCode = isEmailValid && countdown === 0 && !isSubmitting;
    const isPwdLoginDisabled = isSubmitting || !username?.trim() || !password?.trim();
    const isSmsLoginDisabled = isSubmitting || !isEmailValid || !sms?.trim();
    const isLoginDisabled = method === "sms" ? isSmsLoginDisabled : isPwdLoginDisabled;

    useEffect(() => {
        if (countdown <= 0) {
            return;
        }

        const timer = window.setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    window.clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            window.clearInterval(timer);
        };
    }, [countdown]);

    const handleSendCode = (values: loginType) => {
        if (!canSendCode) {
            return;
        }
        sendSms(values)()
            .then((success?) => {
                if (success) {
                    message.success("验证码已发送");
                } else {
                    message.error("验证码发送失败，请稍后再试");
                }
            }).catch(() => {
                message.error("验证码发送失败，请稍后再试");
            });
        setHasSentCode(true);
        setCountdown(60);
    };

    const handleSwitchLoginMethod = () => {
        form.setFieldsValue({
            password: "",
            sms: "",
        });
        setCountdown(0);
        setHasSentCode(false);
        toggleLoginMethod();
    };

    const sendCodeText = countdown > 0
        ? `重新发送(${countdown}s)`
        : hasSentCode
            ? "重新发送"
            : "发送验证码";

    return {
        form,
        method,
        canSendCode,
        isLoginDisabled,
        sendCodeText,
        handleSendCode,
        handleSwitchLoginMethod,
    };
}

export default useLoginForm;