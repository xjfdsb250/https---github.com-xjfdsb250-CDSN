import {
    getAvatarHistoryByIdApi,
    getDefaultAvatarsApi,
    getUserInfoApi,
    setDefaultAvatarApi,
    setHistoryAvatarApi,
    updateProfileApi,
    uploadAvatarApi,
} from "@/apis";
import { API_BASE_URL, PROFILE_TEXT } from "@/constants";
import type { AppDispatch } from "@/store";
import { setUserInfo } from "@/store/modules/user";
import type { updateProfileType, ApiResponse, AvatarTabKey, AvatarSelection } from "@/type";
import { useUserInfo } from "@/utils/modules/user";
import { message } from "antd";
import { useDispatch } from "react-redux";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

function normalizeProfileValues(values?: Partial<updateProfileType>) {
    return {
        username: values?.username ?? "",
        nickname: values?.nickname ?? "",
        email: values?.email ?? "",
    };
}

function normalizeAvatarList(value: unknown) {
    if (!Array.isArray(value)) {
        return [];
    }

    return value
        .map((item) => {
            if (typeof item === "string") {
                return item;
            }

            if (item && typeof item === "object") {
                const avatarUrl = (item as { avatarUrl?: string; url?: string }).avatarUrl
                    || (item as { avatarUrl?: string; url?: string }).url;

                return typeof avatarUrl === "string" ? avatarUrl : "";
            }

            return "";
        })
        .filter(Boolean);
}

function buildAvatarUrl(path: string) {
    if (!path) {
        return "";
    }

    if (path.startsWith("blob:") || path.startsWith("http")) {
        return path;
    }

    return `${API_BASE_URL}${path}`;
}

function useSettingsProfile() {
    const { userInfo, nickname, userId } = useUserInfo();
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const [saving, setSaving] = useState(false);
    const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
    const [avatarTabKey, setAvatarTabKey] = useState<AvatarTabKey>("default");
    const [defaultAvatarPaths, setDefaultAvatarPaths] = useState<string[]>([]);
    const [historyAvatarPaths, setHistoryAvatarPaths] = useState<string[]>([]);
    const [avatarLoading, setAvatarLoading] = useState(false);
    const [avatarSubmitting, setAvatarSubmitting] = useState(false);
    const [selectedAvatar, setSelectedAvatar] = useState<AvatarSelection | null>(null);

    const normalizedInitialValues = useMemo<updateProfileType>(() => ({
        username: userInfo?.username || "",
        nickname: nickname || "",
        email: userInfo?.email || "",
    }), [nickname, userInfo?.email, userInfo?.username]);
    const [initialValues, setInitialValues] = useState<updateProfileType>(normalizedInitialValues);

    useEffect(() => {
        setInitialValues(normalizedInitialValues);
    }, [normalizedInitialValues]);

    useEffect(() => {
        return () => {
            if (selectedAvatar?.source === "upload" && selectedAvatar.previewUrl.startsWith("blob:")) {
                URL.revokeObjectURL(selectedAvatar.previewUrl);
            }
        };
    }, [selectedAvatar]);

    const currentAvatarPath = userInfo?.avatar || "";
    const avatarSrc = buildAvatarUrl(currentAvatarPath);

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
            const res = await updateProfileApi(nextValues) as ApiResponse<unknown>;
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

    const syncUserInfo = async () => {
        const res = await getUserInfoApi() as ApiResponse<unknown>;

        if (res?.code === 200 && res.data) {
            dispatch(setUserInfo(res.data));
        }
    };

    const loadAvatarOptions = async () => {
        setAvatarLoading(true);

        try {
            const [defaultRes, historyRes] = await Promise.all([
                getDefaultAvatarsApi() as Promise<ApiResponse<unknown>>,
                userId
                    ? getAvatarHistoryByIdApi(String(userId)) as Promise<ApiResponse<unknown>>
                    : Promise.resolve({ code: 200, data: [] }),
            ]);

            const nextDefaultAvatars = normalizeAvatarList(defaultRes?.data);
            const nextHistoryAvatars = normalizeAvatarList(historyRes?.data);

            setDefaultAvatarPaths(nextDefaultAvatars);
            setHistoryAvatarPaths(nextHistoryAvatars);

            return {
                nextDefaultAvatars,
                nextHistoryAvatars,
            };
        } catch {
            message.error(PROFILE_TEXT.avatarLoadFailed);
        } finally {
            setAvatarLoading(false);
        }

        return {
            nextDefaultAvatars: [] as string[],
            nextHistoryAvatars: [] as string[],
        };
    };

    const buildExistingAvatarSelection = (source: "default" | "history", path: string): AvatarSelection => ({
        source,
        path,
        previewUrl: buildAvatarUrl(path),
    });

    const getInitialSelectionForTab = (
        tabKey: AvatarTabKey,
        nextDefaultAvatars = defaultAvatarPaths,
        nextHistoryAvatars = historyAvatarPaths,
    ) => {
        if (!currentAvatarPath) {
            return null;
        }

        if (tabKey === "default" && nextDefaultAvatars.includes(currentAvatarPath)) {
            return buildExistingAvatarSelection("default", currentAvatarPath);
        }

        if (tabKey === "history" && nextHistoryAvatars.includes(currentAvatarPath)) {
            return buildExistingAvatarSelection("history", currentAvatarPath);
        }

        return null;
    };

    const openAvatarModal = async () => {
        setIsAvatarModalOpen(true);
        setAvatarTabKey("default");
        setSelectedAvatar(null);

        const { nextDefaultAvatars, nextHistoryAvatars } = await loadAvatarOptions();
        setSelectedAvatar(getInitialSelectionForTab("default", nextDefaultAvatars, nextHistoryAvatars));
    };

    const closeAvatarModal = () => {
        setIsAvatarModalOpen(false);
        setAvatarTabKey("default");
        setSelectedAvatar(null);
    };

    const changeAvatarTab = (nextTabKey: string) => {
        const typedTabKey = nextTabKey as AvatarTabKey;
        setAvatarTabKey(typedTabKey);

        setSelectedAvatar((currentSelection) => {
            if (typedTabKey === "default" && currentSelection?.source === "default") {
                return currentSelection;
            }

            if (typedTabKey === "history" && (currentSelection?.source === "history" || currentSelection?.source === "upload")) {
                return currentSelection;
            }

            return getInitialSelectionForTab(typedTabKey);
        });
    };

    const selectDefaultAvatar = (path: string) => {
        setSelectedAvatar(buildExistingAvatarSelection("default", path));
    };

    const selectHistoryAvatar = (path: string) => {
        setSelectedAvatar(buildExistingAvatarSelection("history", path));
    };

    const selectLocalAvatarFile = (file?: File | null) => {
        if (!file) {
            return false;
        }

        const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
        const maxSize = 10 * 1024 * 1024;

        if (!allowedTypes.includes(file.type)) {
            message.error(PROFILE_TEXT.avatarFileTypeError);
            return false;
        }

        if (file.size > maxSize) {
            message.error(PROFILE_TEXT.avatarFileSizeError);
            return false;
        }

        setAvatarTabKey("history");
        setSelectedAvatar({
            source: "upload",
            file,
            previewUrl: URL.createObjectURL(file),
        });

        return true;
    };

    const applySelectedAvatar = async () => {
        if (!selectedAvatar) {
            message.warning(PROFILE_TEXT.avatarSelectRequired);
            return false;
        }

        setAvatarSubmitting(true);

        try {
            let res: ApiResponse<unknown> | undefined;

            if (selectedAvatar.source === "upload") {
                const formData = new FormData();
                formData.append("file", selectedAvatar.file);
                formData.append("avatar", selectedAvatar.file);
                res = await uploadAvatarApi(formData) as ApiResponse<unknown>;
            } else if (selectedAvatar.source === "history") {
                res = await setHistoryAvatarApi({ avatarUrl: selectedAvatar.path }) as ApiResponse<unknown>;
            } else {
                res = await setDefaultAvatarApi({ avatarUrl: selectedAvatar.path }) as ApiResponse<unknown>;
            }

            if (res?.code === 200) {
                await syncUserInfo();
                message.success(PROFILE_TEXT.avatarUpdateSuccess);
                closeAvatarModal();
                return true;
            }

            message.error(res?.message || PROFILE_TEXT.avatarUpdateFailed);
        } catch {
            message.error(PROFILE_TEXT.avatarUpdateFailed);
        } finally {
            setAvatarSubmitting(false);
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
        currentAvatarPath,
        initialValues,
        buildProfileCards,
        checkHasChanges,
        saving,
        saveProfile,
        isAvatarModalOpen,
        avatarTabKey,
        defaultAvatarPaths,
        historyAvatarPaths,
        avatarLoading,
        avatarSubmitting,
        selectedAvatar,
        openAvatarModal,
        closeAvatarModal,
        changeAvatarTab,
        selectDefaultAvatar,
        selectHistoryAvatar,
        selectLocalAvatarFile,
        applySelectedAvatar,
        goUserHome,
        buildAvatarUrl,
    };
}

export default useSettingsProfile;
