import { createSlice } from "@reduxjs/toolkit";
import { _setToken, _getToken, _clearToken, _setTokenType, _clearTokenType } from "@/utils";
import type { loginByPasswordType, loginByEmailType, ApiResponse } from "@/type";
import { loginApi, getUserInfoApi, sendEmailCodeApi, registerApi } from "@/apis/user";
import { message } from "antd";

const userSlice = createSlice({
    name: "user",
    initialState: {
        token: _getToken(),
        userInfo: null,
    },
    reducers: {
        setToken(state, action) {
            state.token = action.payload.token;
            _setToken(action.payload.token);
            _setTokenType(action.payload.tokenType);
        },
        setUserInfo(state, action) {
            state.userInfo = action.payload;
        },
        clearUserInfo(state) {
            state.token = "";
            state.userInfo = null;
            _clearToken();
            _clearTokenType();
        }
    },
});

const { setToken, setUserInfo, clearUserInfo } = userSlice.actions;
const userReducer = userSlice.reducer;

const fetchLogin = (loginForm: loginByPasswordType) => {
    return async (dispatch: any) => {
        const res = await loginApi(loginForm) as ApiResponse<{ token: string; tokenType: string }>;
        if (res.code === 200) {
            dispatch(setToken({
                token: res.data?.token,
                tokenType: res.data?.tokenType,
            }));
            message.success(res.message || "登录成功");
        } else {
            throw new Error(res.message || "登录失败");
        }
    }
}

const fetchResgister = (registerForm: loginByEmailType) => {
    return async (dispatch: any) => {
        const res = await registerApi(registerForm) as ApiResponse<{ token: string; tokenType: string }>;
        if (res.code === 200) {
            dispatch(setToken({
                token: res.data?.token,
                tokenType: res.data?.tokenType,
            }));
            message.success(res.message || "注册成功");
        } else {
            throw new Error(res.message || "注册失败");
        }
    }
}

const fetchUserInfo = () => {
    return async (dispatch: any) => {
        const res = await getUserInfoApi() as ApiResponse<any>;
        if (res.code === 200) {
            dispatch(setUserInfo(res.data));
        } else {
            throw new Error(res.message || "获取用户信息失败");
        }
    }
}

const sendSms = (loginForm: loginByEmailType) => {
    const email = { "email": loginForm.email };
    return async () => {
        const res = await sendEmailCodeApi(email) as ApiResponse<any>;
        if (res.code === 200) {
            return true;
        }
        return false;

    }
}

export { setToken, setUserInfo, clearUserInfo, fetchLogin, fetchUserInfo, sendSms, fetchResgister };

export default userReducer;