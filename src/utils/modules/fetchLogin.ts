import { setToken, setUserInfo } from "@/store/modules/user";
import { request } from "./request"
import type { loginType } from "@/type";

const fetchLogin = (loginForm: loginType) => {
    return async (dispatch: any) => {
        const res = await request.post("/api/login", loginForm);
        if (res.status === 200) {
            dispatch(setToken(res.data.token));
            dispatch(setUserInfo(res.data.userInfo));
        }
    }
}

export default fetchLogin;
