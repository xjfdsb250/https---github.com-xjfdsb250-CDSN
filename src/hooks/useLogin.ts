import { useState } from "react";
import { useDispatch } from "react-redux";
import { fetchLogin } from "@/utils";
import type { loginType } from "@/type";
import { message } from "antd";

function useLogin() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const dispatch = useDispatch();

    const showModal = () => {
        setIsModalOpen(true);
    };

    const handleOk = async (values: loginType) => {
        if (isSubmitting) {
            return;
        }

        try {
            setIsSubmitting(true);
            await fetchLogin(values)(dispatch);
            setIsModalOpen(false);
        } catch (error) {
            const errorMessage = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
            message.error(errorMessage || "登录失败，请检查账号密码后重试");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        if (isSubmitting) {
            return;
        }
        setIsModalOpen(false);
    };

    return {
        isModalOpen,
        isSubmitting,
        showModal,
        handleOk,
        handleCancel
    };
}

export default useLogin;