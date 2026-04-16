import type { AppDispatch, RootState } from "@/store";
import { createSlice } from "@reduxjs/toolkit";

const themeStore = createSlice({
    name: "theme",
    initialState: { theme: "light" },
    reducers: {
        setTheme: (state, action) => {
            state.theme = action.payload;
        },
    },
});

const { setTheme } = themeStore.actions;
const themeReducer = themeStore.reducer;

function toggleTheme() {
    return (dispatch: AppDispatch, getState: () => RootState) => {
        const currentTheme = getState().theme.theme;
        const newTheme = currentTheme === "light" ? "dark" : "light";
        dispatch(setTheme(newTheme));
    };
}

export { setTheme, toggleTheme };
export default themeReducer;
