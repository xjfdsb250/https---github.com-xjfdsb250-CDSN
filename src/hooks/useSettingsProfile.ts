import { message } from "antd";
import { useDispatch } from "react-redux";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { updateProfileApi } from "@/apis";
import { API_BASE_URL, PROFILE_TEXT } from "@/constants";
import { setUserInfo } from "@/store/modules/user";
import type { updateProfileType } from "@/type";
import { getUserInfo } from "@/utils/modules/user";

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
            { label: PROFILE_TEXT.usernameLabel, value: currentValues.username || PROFILE_TEXT.emptyValue },
            { label: PROFILE_TEXT.nicknameLabel, value: currentValues.nickname || PROFILE_TEXT.emptyValue },
            { label: PROFILE_TEXT.emailLabel, value: currentValues.email || PROFILE_TEXT.emptyValue },
            {
                label: PROFILE_TEXT.profileStatusLabel,
                value: hasChanges ? PROFILE_TEXT.dirtyStatus : PROFILE_TEXT.syncedStatus,
                isWarning: hasChanges,
            },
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

                message.success(PROFILE_TEXT.saveSuccess);
                return true;
            }

            message.error(res?.message || PROFILE_TEXT.saveFailed);
        } catch {
            message.error(PROFILE_TEXT.saveFailed);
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
