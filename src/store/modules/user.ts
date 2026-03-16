import { createSlice } from "@reduxjs/toolkit";
import { _setToken, _getToken, _clearToken } from "@/utils";
import type { loginType } from "@/type";
import { loginApi, getUserInfoApi, sendEmailCodeApi } from "@/apis/user";

const userSlice = createSlice({
    name: "user",
    initialState: {
        token: _getToken(),
        userInfo: null,
    },
    reducers: {
        setToken(state, action) {
            state.token = action.payload;
            _setToken(action.payload);
        },
        setUserInfo(state, action) {
            state.userInfo = action.payload;
        },
        clearUserInfo(state) {
            state.token = "";
            state.userInfo = null;
            _clearToken();
        }
    },
});

const { setToken, setUserInfo, clearUserInfo } = userSlice.actions;
const userReducer = userSlice.reducer;

const fetchLogin = (loginForm: loginType) => {
    return async (dispatch: any) => {
        loginApi(loginForm)
            .then((res) => {
                if (res.status === 200) {
                    dispatch(setToken(res.data.token));
                }
            })
            .catch((error) => {
                console.error("Login failed:", error);
            });

        const res = {
            status: 200,
            data: {
                token: "sample-token"
            }
        }
        if (res.status === 200) {
            dispatch(setToken(res.data.token));
        }
    }
}

const fetchUserInfo = () => {
    return async (dispatch: any) => {
        getUserInfoApi().then((res) => {
            if (res.status === 200) {
                dispatch(setUserInfo(res.data.userInfo));
            }
        }).catch((error) => {
            console.error("Failed to fetch user info:", error);
        });
        const res = {
            status: 200,
            data: {
                userInfo: {
                    username: "Wt Sama",
                    email: ""
                }
            }
        }
        if (res.status === 200) {
            dispatch(setUserInfo(res.data.userInfo));
        }
    }
}

const sendSms = (loginForm: loginType) => {
    const email = { "email": loginForm.username ? loginForm.username : "" };
    return async () => {
        sendEmailCodeApi(email)
            .then((res) => {
                if (res.status === 200) {
                    return true;
                }
                return false;
            }).catch((error) => {
                console.error("Failed to send email code:", error);
                return false;
            });
        return true;
        // const res = {
        //     status: 200,
        // }
        // if (res.status === 200) {
        //     return true;
        // }
    }
}

export { setToken, setUserInfo, clearUserInfo, fetchLogin, fetchUserInfo, sendSms };

export default userReducer;