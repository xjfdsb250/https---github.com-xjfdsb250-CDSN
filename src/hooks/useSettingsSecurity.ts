import { updatePasswordApi } from "@/apis/settings";
import { getPublicKeyApi } from "@/apis/user";
import { SECURITY_TEXT, CRYPTO_TEXT } from "@/constants";
import type { updatePasswordType, ApiResponse, EncryptedUpdatePasswordType } from "@/type";
import { encryptWithPublicKey } from "@/utils/modules/crypto";
import { useUserInfo } from "@/utils/modules/user";
import { message } from "antd";
import { useState } from "react";

function useSettingsSecurity() {
    const { userInfo } = useUserInfo();
    const [submitting, setSubmitting] = useState(false);

    const phone = userInfo?.phone || "";
    const isPhoneBound = Boolean(phone);

    const bindPhoneNow = () => {
        message.info(SECURITY_TEXT.bindPhoneDeveloping);
    };

    const changePassword = async (values: updatePasswordType) => {
        setSubmitting(true);

        try {
            const keyRes = await getPublicKeyApi() as ApiResponse<string>;
            if (keyRes.code !== 200 || !keyRes.data) {
                message.error(CRYPTO_TEXT.publicKeyFetchFailed);
                return false;
            }
            const publicKey = keyRes.data;
            const encryptedForm: EncryptedUpdatePasswordType = {
                encryptedNewPassword: encryptWithPublicKey(values.newPassword, publicKey),
            };
            if (values.oldPassword) {
                encryptedForm.encryptedOldPassword = encryptWithPublicKey(values.oldPassword, publicKey);
            }
            const res = await updatePasswordApi(encryptedForm) as { code?: number; message?: string };

            if (res?.code === 200) {
                message.success(SECURITY_TEXT.updateSuccess);
                return true;
            }

            message.error(res?.message || SECURITY_TEXT.updateFailed);
        } catch {
            message.error(SECURITY_TEXT.updateFailed);
        } finally {
            setSubmitting(false);
        }

        return false;
    };

    return {
        phone,
        isPhoneBound,
        submitting,
        bindPhoneNow,
        changePassword,
    };
}

export default useSettingsSecurity;
