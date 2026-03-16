import { request } from "@/utils";
import type { loginType, emailType } from "@/type";

export function loginApi(loginInfo: loginType) {
    return request({
        method: "post",
        url: "/login",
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