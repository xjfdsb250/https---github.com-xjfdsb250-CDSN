// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { getArticlesByPageApi } from "@/apis/article";
import HomeArticlesContent from "./HomeArticlesComponents";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import homeDashboardReducer from "@/store/modules/homeDashboard";
import loginMethodReducer from "@/store/modules/loginMethodStore";
import themeReducer from "@/store/modules/theme";
import userReducer from "@/store/modules/user";
import { describe, expect, it, vi } from "vitest";
import { ArticleSearchContent } from "./ArticleSearchCardComponents";

vi.mock("@/apis/article", () => ({
    getArticlesByPageApi: vi.fn(),
}));

vi.mock("antd", async () => {
    const actual = await vi.importActual<typeof import("antd")>("antd");

    return {
        ...actual,
        message: {
            error: vi.fn(),
        },
    };
});

const mockedGetArticlesByPageApi = vi.mocked(getArticlesByPageApi);

const createArticleRecord = (articleId: number, title: string) => ({
    articleId,
    authorId: 1,
    authorUsername: "author",
    authorNickname: "作者",
    authorAvatar: "",
    categoryId: null,
    categoryName: null,
    type: "ARTICLE" as const,
    title,
    summary: `${title} 摘要`,
    coverUrl: null,
    visibility: "PUBLIC" as const,
    status: 1 as const,
    allowComment: true,
    pinned: false,
    featured: false,
    viewCount: 10,
    commentCount: 2,
    likeCount: 3,
    favoriteCount: 0,
    shareCount: 0,
    wordCount: 120,
    likedByMe: false,
    favoritedByMe: false,
    contentText: `${title} 正文`,
    contentMarkdown: null,
    contentHtml: null,
    tocJson: null,
    tags: [{ tagId: 1, name: "React" }],
    mediaList: [],
    publishedAt: "2026-05-12T08:00:00.000Z",
    createdAt: "2026-05-12T08:00:00.000Z",
    updatedAt: "2026-05-12T08:00:00.000Z",
});

const createArticlePageResponse = (keyword?: string) => ({
    code: 200,
    message: "success",
    data: {
        records: keyword
            ? [createArticleRecord(2, "React 搜索结果")]
            : [createArticleRecord(1, "默认文章")],
        count: 1,
        page: 0,
        size: 4,
        hasNext: false,
    },
}) as unknown as Awaited<ReturnType<typeof getArticlesByPageApi>>;

describe("home article search", () => {
    it("loads searched articles into the latest articles card after submit", async () => {
        mockedGetArticlesByPageApi.mockImplementation((params) => Promise.resolve(createArticlePageResponse(params?.keyword ?? undefined)));

        const store = configureStore({
            reducer: {
                user: userReducer,
                loginMethod: loginMethodReducer,
                theme: themeReducer,
                homeDashboard: homeDashboardReducer,
            },
            middleware: (getDefaultMiddleware) => getDefaultMiddleware({
                serializableCheck: false,
            }),
        });

        render(
            <Provider store={store}>
                <MemoryRouter>
                    <ArticleSearchContent />
                    <HomeArticlesContent />
                </MemoryRouter>
            </Provider>,
        );

        expect(store.getState().homeDashboard.articleSearchKeyword).toBe("");
        expect(await screen.findByText("默认文章")).toBeInTheDocument();

        await waitFor(() => {
            expect(mockedGetArticlesByPageApi).toHaveBeenCalledWith(expect.objectContaining({
                keyword: null,
            }));
        });

        const user = userEvent.setup();
        await user.type(screen.getByPlaceholderText("输入关键词后按回车或点击搜索"), "React");
        await user.click(screen.getByRole("button", { name: /搜\s*索/ }));

        await waitFor(() => {
            expect(mockedGetArticlesByPageApi).toHaveBeenLastCalledWith(expect.objectContaining({
                keyword: "React",
            }));
        });

        expect(await screen.findByText("React 搜索结果")).toBeInTheDocument();
    });
});
