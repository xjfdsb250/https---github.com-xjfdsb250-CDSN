import { createSlice } from "@reduxjs/toolkit";
import { _setToken, _getToken, _clearToken } from "@/utils";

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

export { setToken, setUserInfo, clearUserInfo };

export default userReducer;