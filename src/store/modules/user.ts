import { loginApi, getUserInfoApi, sendEmailCodeApi, registerApi, getPublicKeyApi } from "@/apis/user";
import { AUTH_TEXT, COMMON_TEXT, CRYPTO_TEXT } from "@/constants";
import type { AppDispatch } from "@/store";
import type { ApiResponse, LoginUserData, loginByEmailType, loginByPasswordType, SendEmailCodeData, userInfoType, EncryptedLoginByPasswordType } from "@/type";
import { _setToken, _getToken, _clearToken, _setTokenType, _clearTokenType, encryptWithPublicKey } from "@/utils";
import { createSlice } from "@reduxjs/toolkit";
import { message } from "antd";

const userSlice = createSlice({
    name: "user",
    initialState: {
        token: _getToken(),
        userInfo: null as userInfoType | null,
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
    return async (dispatch: AppDispatch) => {
        const keyRes = await getPublicKeyApi() as ApiResponse<string>;
        if (keyRes.code !== 200 || !keyRes.data) {
            throw new Error(CRYPTO_TEXT.publicKeyFetchFailed);
        }
        const encryptedPassword = encryptWithPublicKey(loginForm.password, keyRes.data);
        const encryptedForm: EncryptedLoginByPasswordType = {
            username: loginForm.username,
            encryptedPassword,
        };
        const res = await loginApi(encryptedForm) as ApiResponse<LoginUserData>;
        if (res.code === 200) {
            dispatch(setToken({
                token: res.data?.token,
                tokenType: res.data?.tokenType,
            }));
            message.success(res.message || AUTH_TEXT.loginSuccess);
        } else {
            throw new Error(res.message || AUTH_TEXT.loginFailed);
        }
    };
};

const fetchResgister = (registerForm: loginByEmailType) => {
    return async (dispatch: AppDispatch) => {
        const res = await registerApi(registerForm) as ApiResponse<LoginUserData>;
        if (res.code === 200) {
            dispatch(setToken({
                token: res.data?.token,
                tokenType: res.data?.tokenType,
            }));
            message.success(res.message || AUTH_TEXT.registerSuccess);
        } else {
            throw new Error(res.message || AUTH_TEXT.registerFailed);
        }
    };
};

const fetchUserInfo = () => {
    return async (dispatch: AppDispatch) => {
        const res = await getUserInfoApi() as ApiResponse<LoginUserData>;
        if (res.code === 200) {
            dispatch(setUserInfo(res.data));
        } else {
            throw new Error(res.message || COMMON_TEXT.fetchUserInfoFailed);
        }
    };
};

const sendSms = (loginForm: loginByEmailType) => {
    const email = { email: loginForm.email };
    return async () => {
        const res = await sendEmailCodeApi(email) as ApiResponse<SendEmailCodeData>;
        if (res.code === 200) {
            return true;
        }
        return false;
    };
};

export { setToken, setUserInfo, clearUserInfo, fetchLogin, fetchUserInfo, sendSms, fetchResgister };

export default userReducer;
