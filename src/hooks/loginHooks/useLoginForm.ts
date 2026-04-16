import { AUTH_TEXT } from "@/constants";
import useLoginToggle from "@/hooks/loginHooks/useLoginToggle";
import { sendSms } from "@/store/modules/user";
import type { loginByPasswordType, loginByEmailType } from "@/type";
import { Form, message } from "antd";
import { useEffect, useState } from "react";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function useLoginForm(isSubmitting: boolean) {
    const { method, toggleLoginMethod } = useLoginToggle();
    const [passwordForm] = Form.useForm<loginByPasswordType>();
    const [emailForm] = Form.useForm<loginByEmailType>();

    const username = Form.useWatch("username", passwordForm);
    const password = Form.useWatch("password", passwordForm);
    const email = Form.useWatch("email", emailForm);
    const sms = Form.useWatch("code", emailForm);
    const [countdown, setCountdown] = useState(0);
    const [hasSentCode, setHasSentCode] = useState(false);

    const isEmailValid = EMAIL_REGEX.test(email || "");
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

    const handleSendCode = (values: loginByEmailType) => {
        if (!canSendCode) {
            return;
        }
        sendSms(values)()
            .then((success) => {
                if (success) {
                    message.success(AUTH_TEXT.codeSentSuccess);
                } else {
                    message.error(AUTH_TEXT.codeSendFailed);
                }
            }).catch(() => {
                message.error(AUTH_TEXT.codeSendRetryFailed);
            });
        setHasSentCode(true);
        setCountdown(60);
    };

    const handleSwitchLoginMethod = () => {
        if (method === "password") {
            passwordForm.resetFields();
        } else {
            emailForm.resetFields();
        }

        setCountdown(0);
        setHasSentCode(false);
        toggleLoginMethod();
    };

    const sendCodeText = countdown > 0
        ? AUTH_TEXT.resendCodeCountdown(countdown)
        : hasSentCode
            ? AUTH_TEXT.resendCode
            : AUTH_TEXT.sendCode;

    return {
        passwordForm,
        emailForm,
        method,
        canSendCode,
        isLoginDisabled,
        sendCodeText,
        handleSendCode,
        handleSwitchLoginMethod,
    };
}

export default useLoginForm;
