import { request } from "./request"
import type { loginType } from "@/type";

const sendSms = (loginForm: loginType) => {
    const phone = { "phone": loginForm.username };
    return async () => {
        const res = await request.post("/api/send-sms", phone);
        if (res.status === 200) {
            return true;
        }
        return false;
    }
}

export default sendSms;