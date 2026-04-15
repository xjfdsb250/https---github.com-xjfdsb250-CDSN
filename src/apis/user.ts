import { request } from "@/utils";
import type { loginByEmailType, emailType, loginByPasswordType, updateProfileType, updatePasswordType } from "@/type";

export function loginApi(loginInfo: loginByPasswordType) {
    return request({
        method: "post",
        url: "user/login",
        data: loginInfo,
    })
}

export function registerApi(registerInfo: loginByEmailType) {
    const url = "/user/register";
    return request({
        method: "post",
        url: url,
        data: registerInfo,
    })
}

export function getUserInfoApi() {
    return request({
        method: "get",
        url: "/user/info",
    })
}

export function sendEmailCodeApi(email: emailType) {
    return request({
        method: "post",
        url: "/user/send-email-code",
        data: email,
    })
}

export function logoutApi() {
    return request({
        method: "post",
        url: "/user/logout",
    })
}

export function getInfoByIdApi(id: string) {
    return request({
        method: "get",
        url: `/user/${id}`,
    })
}

export function updateProfileApi(profileData: updateProfileType) {
    return request({
        method: "post",
        url: "/user/update-info",
        data: profileData,
    })
}

export function updatePasswordApi(passwordData: updatePasswordType) {
    return request({
        method: "post",
        url: "/user/update-password",
        data: passwordData,
    })
}