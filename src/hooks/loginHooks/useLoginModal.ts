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
        setIsSubmitting(true);
        fetchLogin(values)(dispatch)
            .then(() => {
                setIsModalOpen(false);
                navigate("/");
                message.success("登录成功");
            }).catch((error) => {
                const errorMessage =
                    error instanceof Error
                        ? error.message
                        : (error as any)?.response?.data?.message
                            ? (error as any).response.data.message
                            : typeof error === "string"
                                ? error
                                : "请求失败，请稍后再试";

                message.error(errorMessage);
            })
            .finally(() => {
                setIsSubmitting(false);
            });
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