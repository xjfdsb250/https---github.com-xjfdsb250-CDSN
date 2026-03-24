import { message } from "antd";
import { useDispatch } from "react-redux";
import { fetchLogin, fetchResgister, fetchUserInfo } from "@/store/modules/user";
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

    const getErrorMessage = (error: unknown) => {
        if (error instanceof Error) {
            return error.message;
        }
        if ((error as any)?.response?.data?.message) {
            return (error as any).response.data.message;
        }
        if (typeof error === "string") {
            return error;
        }
        return "请求失败，请稍后再试";
    };

    const runAuthFlow = async (submitAction: () => Promise<void>) => {
        setIsSubmitting(true);
        try {
            await submitAction();
            await fetchUserInfo()(dispatch);
            setIsModalOpen(false);
            navigate("/");
        } catch (error) {
            message.error(getErrorMessage(error));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleOk = async (values: loginByPasswordType | loginByEmailType) => {
        if (isSubmitting) {
            return;
        }

        let submitAction: (() => Promise<void>) | null = null;

        if ("username" in values) {
            submitAction = async () => {
                await fetchLogin(values)(dispatch);
            };
        }

        if ("email" in values) {
            submitAction = async () => {
                await fetchResgister(values)(dispatch);
            };
        }

        if (!submitAction) {
            return;
        }

        await runAuthFlow(submitAction);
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