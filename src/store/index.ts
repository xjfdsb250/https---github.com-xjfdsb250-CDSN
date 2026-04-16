import { configureStore } from "@reduxjs/toolkit";
import loginMethodReducer from "@/store/modules/loginMethodStore.ts";
import userReducer from "./modules/user";
import themeReducer from "./modules/theme";
import homeDashboardReducer from "./modules/homeDashboard";

const store = configureStore({
    reducer: {
        user: userReducer,
        loginMethod: loginMethodReducer,
        theme: themeReducer,
        homeDashboard: homeDashboardReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false,
        }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
