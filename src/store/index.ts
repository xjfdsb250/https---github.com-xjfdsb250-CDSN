import { configureStore } from "@reduxjs/toolkit";
import loginMethodReducer from "@/store/modules/loginMethodStore.ts";
import userReducer from "./modules/user";
import themeReducer from "./modules/theme";

const store = configureStore({
    reducer: {
        user: userReducer,
        loginMethod: loginMethodReducer,
        theme: themeReducer
    },
});

export default store;