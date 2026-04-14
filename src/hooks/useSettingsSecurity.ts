import { message } from "antd";
import { useState } from "react";
import { getUserInfo } from "@/utils/modules/user";

function useSettingsSecurity() {
    const { userInfo } = getUserInfo();
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const phone = userInfo?.phone || "";
    const isPhoneBound = Boolean(phone);

    const bindPhoneNow = () => {
        message.info("手机号绑定流程开发中");
    };

    const changePassword = () => {
        if (!oldPassword || !newPassword || !confirmPassword) {
            message.warning("请填写完整密码信息");
            return;
        }
        if (newPassword.length < 6) {
            message.warning("新密码至少 6 位");
            return;
        }
        if (newPassword !== confirmPassword) {
            message.error("两次新密码不一致");
            return;
        }

        message.success("密码修改成功（演示）");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
    };

    return {
        phone,
        isPhoneBound,
        oldPassword,
        newPassword,
        confirmPassword,
        setOldPassword,
        setNewPassword,
        setConfirmPassword,
        bindPhoneNow,
        changePassword,
    };
}

export default useSettingsSecurity;
