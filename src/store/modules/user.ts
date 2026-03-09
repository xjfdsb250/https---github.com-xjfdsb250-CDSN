import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
    name: "user",
    initialState: {
        token: "",
    },
    reducers: {
        setToken(state, action) {
            state.token = action.payload;
        },
    },
});

const { setToken } = userSlice.actions;
const userReducer = userSlice.reducer;

export { setToken };    

export default userReducer;