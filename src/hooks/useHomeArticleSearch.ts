import { HOME_TEXT } from "@/constants";
import { setArticleSearchKeyword } from "@/store/modules/homeDashboard";
import type { RootState } from "@/store";
import { useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

function useHomeArticleSearch() {
    const dispatch = useDispatch();
    const articleSearchKeyword = useSelector((state: RootState) => state.homeDashboard.articleSearchKeyword);
    const [draftKeyword, setDraftKeyword] = useState(articleSearchKeyword);

    const updateDraftKeyword = useCallback((value: string) => {
        setDraftKeyword(value);
    }, []);

    const submitKeyword = useCallback((value?: string) => {
        const normalizedKeyword = (value ?? draftKeyword).trim();
        dispatch(setArticleSearchKeyword(normalizedKeyword));
        setDraftKeyword(normalizedKeyword);
    }, [dispatch, draftKeyword]);

    const clearKeyword = useCallback(() => {
        dispatch(setArticleSearchKeyword(""));
        setDraftKeyword("");
    }, [dispatch]);

    return {
        text: HOME_TEXT,
        draftKeyword,
        articleSearchKeyword,
        updateDraftKeyword,
        submitKeyword,
        clearKeyword,
    };
}

export default useHomeArticleSearch;
