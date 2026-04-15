import { message } from "antd";
import { useState } from "react";
import { updatePasswordApi } from "@/apis";
import { SECURITY_TEXT } from "@/constants";
import type { updatePasswordType } from "@/type";
import { getUserInfo } from "@/utils/modules/user";

function useSettingsSecurity() {
    const { userInfo } = getUserInfo();
    const [submitting, setSubmitting] = useState(false);

    const phone = userInfo?.phone || "";
    const isPhoneBound = Boolean(phone);

    const bindPhoneNow = () => {
        message.info(SECURITY_TEXT.bindPhoneDeveloping);
    };

    const changePassword = async (values: updatePasswordType) => {
        setSubmitting(true);

        try {
            const res = await updatePasswordApi(values) as { code?: number; message?: string };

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
