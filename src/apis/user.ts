import { request } from "@/utils";
import type { loginByEmailType, emailType, loginByPasswordType } from "@/type";

export function loginApi(loginInfo: loginByPasswordType | loginByEmailType) {
    const url = "username" in loginInfo ? "/login-by-password" : "/login-by-email";
    return request({
        method: "post",
        url: url,
        data: loginInfo,
    })
}

export function getUserInfoApi() {
    return request({
        method: "get",
        url: "/user/profile",
    })
}

export function sendEmailCodeApi(email: emailType) {
    return request({
        method: "post",
        url: "/send-email-code",
        data: email,
    })
}