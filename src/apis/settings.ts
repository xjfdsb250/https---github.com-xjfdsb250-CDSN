import { request } from "@/utils/modules/request";
import type { updatePasswordType, EncryptedUpdatePasswordType, updateProfileType } from "@/type";

type AvatarUrlPayload = {
    avatarUrl: string;
};

export function updateProfileApi(profileData: updateProfileType) {
    return request({
        method: "post",
        url: "/user/update-info",
        data: profileData,
    })
}

export function updatePasswordApi(passwordData: updatePasswordType | EncryptedUpdatePasswordType) {
    return request({
        method: "post",
        url: "/user/update-password",
        data: passwordData,
    })
}

export function uploadAvatarApi(formData: FormData) {
    return request({
        method: "post",
        url: "/user/upload-avatar",
        data: formData,
        headers: {
            "Content-Type": "multipart/form-data",
        },
    })
}

export function getDefaultAvatarsApi() {
    return request({
        method: "get",
        url: "/user/default-avatars",
    })
}

export function setDefaultAvatarApi(avatarData: AvatarUrlPayload) {
    return request({
        method: "post",
        url: "/user/select-default-avatar",
        data: avatarData,
    })
}

export function getAvatarHistoryByIdApi(id: string) {
    return request({
        method: "get",
        url: `/user/${id}/avatar-history`,
    })
}

export function setHistoryAvatarApi(avatarData: AvatarUrlPayload) {
    return request({
        method: "post",
        url: "/user/select-history-avatar",
        data: avatarData,
    })
}
