import { message } from "antd";
import { useDispatch } from "react-redux";
import { fetchLogin } from "@/store/modules/user";
import type { loginByPasswordType, loginByEmailType } from "@/type";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function useLogin() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const showModal = () => {
        setIsModalOpen(true);
    };

    const handleOk = async (values: loginByPasswordType | loginByEmailType) => {
        if (isSubmitting) {
            return;
        }
        try {
            setIsSubmitting(true);
            await fetchLogin(values)(dispatch);
            setIsModalOpen(false);
            navigate("/");
            message.success("登录成功");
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