import { createSlice } from "@reduxjs/toolkit";
import { _setToken, _getToken } from "@/utils";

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
        }
    },
});

const { setToken, setUserInfo } = userSlice.actions;
const userReducer = userSlice.reducer;

export { setToken, setUserInfo };

export default userReducer;