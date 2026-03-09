import { createSlice } from "@reduxjs/toolkit";

const loginMethodStore = createSlice({
    name: "loginMethod",
    initialState: { method: "password" },
    reducers: {
        setLoginMethod: (state, action) => {
            state.method = action.payload;
        },
    },
}); 

const { setLoginMethod } = loginMethodStore.actions;
const loginMethodReducer = loginMethodStore.reducer;

export { setLoginMethod };
export default loginMethodReducer;