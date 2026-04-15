import { message } from "antd";
import { useDispatch } from "react-redux";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { updateProfileApi } from "@/apis";
import { API_BASE_URL } from "@/constants";
import { setUserInfo } from "@/store/modules/user";
import type { updateProfileType } from "@/type";
import { getUserInfo } from "@/utils/modules/user";

const TEXT = {
    usernameLabel: "\u7528\u6237\u540d",
    nicknameLabel: "\u5f53\u524d\u6635\u79f0",
    emailLabel: "\u8054\u7cfb\u90ae\u7bb1",
    profileStatusLabel: "\u8d44\u6599\u72b6\u6001",
    syncedStatus: "\u5df2\u540c\u6b65\u6700\u65b0\u8d44\u6599",
    dirtyStatus: "\u6709\u672a\u4fdd\u5b58\u4fee\u6539",
    saveSuccess: "\u8d44\u6599\u66f4\u65b0\u6210\u529f",
    saveFailed: "\u8d44\u6599\u66f4\u65b0\u5931\u8d25",
};

function normalizeProfileValues(values?: Partial<updateProfileType>) {
    return {
        username: values?.username ?? "",
        nickname: values?.nickname ?? "",
        email: values?.email ?? "",
    };
}

function useSettingsProfile() {
    const { userInfo, nickname, userId } = getUserInfo();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [saving, setSaving] = useState(false);

    const normalizedInitialValues = useMemo<updateProfileType>(() => ({
        username: userInfo?.username || "",
        nickname: nickname || "",
        email: userInfo?.email || "",
    }), [nickname, userInfo?.email, userInfo?.username]);
    const [initialValues, setInitialValues] = useState<updateProfileType>(normalizedInitialValues);

    useEffect(() => {
        setInitialValues(normalizedInitialValues);
    }, [normalizedInitialValues]);

    const avatarSrc = userInfo?.avatar ? `${API_BASE_URL}${userInfo.avatar}` : "";

    const checkHasChanges = (values?: Partial<updateProfileType>) => {
        if (!values) {
            return false;
        }

        const nextValues = normalizeProfileValues(values);

        return (
            nextValues.username !== initialValues.username
            || nextValues.nickname !== initialValues.nickname
            || nextValues.email !== initialValues.email
        );
    };

    const buildProfileCards = (values?: Partial<updateProfileType>) => {
        const currentValues: updateProfileType = {
            username: values?.username ?? initialValues.username,
            nickname: values?.nickname ?? initialValues.nickname,
            email: values?.email ?? initialValues.email,
        };
        const hasChanges = checkHasChanges(values);

        return [
            { label: TEXT.usernameLabel, value: currentValues.username || "--" },
            { label: TEXT.nicknameLabel, value: currentValues.nickname || "--" },
            { label: TEXT.emailLabel, value: currentValues.email || "--" },
            { label: TEXT.profileStatusLabel, value: hasChanges ? TEXT.dirtyStatus : TEXT.syncedStatus },
        ];
    };

    const saveProfile = async (values: updateProfileType) => {
        const nextValues = normalizeProfileValues(values);

        if (!checkHasChanges(nextValues)) {
            return false;
        }

        setSaving(true);

        try {
            const res = await updateProfileApi(nextValues) as { code?: number; message?: string };
            if (res?.code === 200) {
                setInitialValues(nextValues);

                if (userInfo) {
                    dispatch(setUserInfo({
                        ...userInfo,
                        ...nextValues,
                    }));
                }

                message.success(TEXT.saveSuccess);
                return true;
            }

            message.error(res?.message || TEXT.saveFailed);
        } catch {
            message.error(TEXT.saveFailed);
        } finally {
            setSaving(false);
        }

        return false;
    };

    const goUserHome = () => {
        if (!userId) {
            return;
        }

        navigate(`/user/${userId}`);
    };

    return {
        avatarSrc,
        initialValues,
        buildProfileCards,
        checkHasChanges,
        saving,
        saveProfile,
        goUserHome,
    };
}

export default useSettingsProfile;
