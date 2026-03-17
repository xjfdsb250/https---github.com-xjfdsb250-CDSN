import { request } from "@/utils";
import type { loginByEmailType, emailType, loginByPasswordType } from "@/type";

export function loginApi(loginInfo: loginByPasswordType | loginByEmailType) {
    const url = "username" in loginInfo ? "/user/login" : "/user/login-by-email";
    return request({
        method: "post",
        url: url,
        data: loginInfo,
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
        url: "/send-email-code",
        data: email,
    })
}

export function logoutApi() {
    return request({
        method: "post",
        url: "/user/logout",
    })
}