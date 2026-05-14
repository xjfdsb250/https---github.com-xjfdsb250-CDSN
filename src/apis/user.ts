import { request } from "@/utils/modules/request";
import type { loginByEmailType, emailType, loginByPasswordType, EncryptedLoginByPasswordType } from "@/type";

export function loginApi(loginInfo: loginByPasswordType | EncryptedLoginByPasswordType) {
    return request({
        method: "post",
        url: "user/login",
        data: loginInfo,
    })
}

export function getPublicKeyApi() {
    return request({
        method: "get",
        url: "/user/public-key",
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

export function searchUsersByPageApi(keyword: string, page: number, size: number) {
    return request({
        method: "get",
        url: "/user/search",
        params: {
            keyword,
            page,
            size,
        },
    })
}
