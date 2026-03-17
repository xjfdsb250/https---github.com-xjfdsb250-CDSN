import { createSlice } from "@reduxjs/toolkit";
import { _setToken, _getToken, _clearToken, _setTokenType, _clearTokenType } from "@/utils";
import type { loginByPasswordType, loginByEmailType } from "@/type";
import { loginApi, getUserInfoApi, sendEmailCodeApi } from "@/apis/user";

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

const fetchLogin = (loginForm: loginByPasswordType | loginByEmailType) => {
    return async (dispatch: any) => {
        const res = await loginApi(loginForm)
        if (res.code === 200) {
            dispatch(setToken({
                token: res.data.token,
                tokenType: res.data.tokenType,
            }));
            dispatch(setUserInfo(res.data.userInfoVO));
        } else {
            throw new Error(res.message || "登录失败");
        }
    }
}

const fetchUserInfo = () => {
    return async (dispatch: any) => {
        getUserInfoApi().then((res) => {
            if (res.code === 200 && res.data.id) {
                dispatch(setUserInfo(res.data));
            }
        }).catch((error) => {
            console.log("Failed to fetch user info:", error);
        });
    }
}

const sendSms = (loginForm: loginByEmailType) => {
    const email = { "email": loginForm.email };
    return async () => {
        sendEmailCodeApi(email)
            .then((res) => {
                if (res.code === 200) {
                    return true;
                }
                return false;
            }).catch((error) => {
                console.log("Failed to send email code:", error);
                return false;
            });
    }
}

export { setToken, setUserInfo, clearUserInfo, fetchLogin, fetchUserInfo, sendSms };

export default userReducer;