import { COMMON_TEXT } from "@/constants";
import { fetchLogin, fetchResgister, fetchUserInfo } from "@/store/modules/user";
import type { loginByPasswordType, loginByEmailType } from "@/type";
import { message } from "antd";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

type ErrorWithResponse = {
    response?: {
        data?: {
            message?: string;
        };
    };
};

function useLogin() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const showModal = () => {
        setIsModalOpen(true);
    };

    const getErrorMessage = (error: unknown) => {
        const responseError = error as ErrorWithResponse;
        if (error instanceof Error) {
            return error.message;
        }
        if (responseError.response?.data?.message) {
            return responseError.response.data.message;
        }
        if (typeof error === "string") {
            return error;
        }
        return COMMON_TEXT.requestFailed;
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
