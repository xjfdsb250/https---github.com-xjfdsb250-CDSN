import { createSlice } from "@reduxjs/toolkit";
import type { cardItemType, HomeCardColumn } from "@/type";
import { initialHomeCardItems } from "@/pages/Home/cards";

type HomeDashboardState = {
    items: cardItemType[];
    articleSearchKeyword: string;
};

const initialState: HomeDashboardState = {
    items: initialHomeCardItems,
    articleSearchKeyword: "",
};

const homeDashboardSlice = createSlice({
    name: "homeDashboard",
    initialState,
    reducers: {
        setHomeCards(state, action: { payload: cardItemType[] }) {
            state.items = action.payload;
        },
        setArticleSearchKeyword(state, action: { payload: string }) {
            state.articleSearchKeyword = action.payload;
        },
        toggleCardVisible(state, action: { payload: number }) {
            const target = state.items.find((item) => item.id === action.payload);
            if (target) {
                target.visible = !target.visible;
            }
        },
        updateCardColumn(state, action: { payload: { id: number; column: HomeCardColumn } }) {
            const target = state.items.find((item) => item.id === action.payload.id);
            if (target) {
                target.column = action.payload.column;
            }
        },
        updateCardOrder(state, action: { payload: { id: number; order: number } }) {
            const target = state.items.find((item) => item.id === action.payload.id);
            if (target) {
                target.order = action.payload.order;
            }
        },
    },
});

const { setArticleSearchKeyword, setHomeCards, toggleCardVisible, updateCardColumn, updateCardOrder } = homeDashboardSlice.actions;
const homeDashboardReducer = homeDashboardSlice.reducer;

export { setArticleSearchKeyword, setHomeCards, toggleCardVisible, updateCardColumn, updateCardOrder };
export default homeDashboardReducer;
