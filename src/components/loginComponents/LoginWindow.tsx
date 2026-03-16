import { Modal, Button } from "antd";
import useLogin from "@/hooks/loginHooks/useLoginModal";
import LoginForm from "@/components/loginComponents/LoginForm";
import type { loginByPasswordType, loginByEmailType } from "@/type";
import { useEffect, type ReactNode } from "react";
import "./index.scss";

const LoginWindow = ({ trigger }: { trigger?: ReactNode }) => {
    const { isModalOpen, isSubmitting, showModal, handleOk, handleCancel } = useLogin();

    useEffect(() => {
        const handleOpenLoginModal = () => {
            showModal();
        };

        window.addEventListener("open-login-modal", handleOpenLoginModal);

        return () => {
            window.removeEventListener("open-login-modal", handleOpenLoginModal);
        };
    }, [showModal]);

    return (<>
        {trigger ? (
            <span onClick={showModal}>{trigger}</span>
        ) : (
            <Button type="primary" onClick={showModal}>
                登录
            </Button>
        )}
        <Modal
            open={isModalOpen}
            footer={null}
            centered={true}
            onCancel={handleCancel}
            destroyOnHidden
            maskClosable={!isSubmitting}
            closable={!isSubmitting}
            keyboard={!isSubmitting}
        >
            <LoginForm
                isSubmitting={isSubmitting}
                onSuccess={(values: loginByPasswordType | loginByEmailType) => {
                    handleOk(values);
                }}
            />
        </Modal>
    </>)

}

export default LoginWindow;