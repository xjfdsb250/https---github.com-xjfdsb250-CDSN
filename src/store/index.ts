import { configureStore } from "@reduxjs/toolkit";
import loginMethodReducer from "@/store/modules/loginMethodStore.ts";
import userReducer from "./modules/user";

const store = configureStore({
    reducer: {
        user: userReducer,
        loginMethod: loginMethodReducer,
    },
});

export default store;