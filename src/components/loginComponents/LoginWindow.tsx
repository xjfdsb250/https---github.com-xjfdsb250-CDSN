import { Modal, Button } from "antd";
import useLogin from "@/hooks/loginHooks/useLoginModal";
import LoginForm from "@/components/loginComponents/LoginForm";
import type { loginType } from "@/type";

const LoginWindow = () => {
    const { isModalOpen, isSubmitting, showModal, handleOk, handleCancel } = useLogin();

    return (<>
        <Button type="primary" onClick={showModal}>
            登录
        </Button>
        <Modal
            open={isModalOpen}
            footer={null}
            centered={true}
            onCancel={handleCancel}
            maskClosable={!isSubmitting}
            closable={!isSubmitting}
            keyboard={!isSubmitting}
        >
            <LoginForm
                isSubmitting={isSubmitting}
                onSuccess={(values: loginType) => {
                    handleOk(values);
                }}
            />
        </Modal>
    </>)

}

export default LoginWindow;