// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { configureStore } from "@reduxjs/toolkit";
import { getArticlesByPageApi } from "@/apis/article";
import homeDashboardReducer from "@/store/modules/homeDashboard";
import loginMethodReducer from "@/store/modules/loginMethodStore";
import themeReducer from "@/store/modules/theme";
import userReducer from "@/store/modules/user";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ArticleSearchContent } from "./ArticleSearchCardComponents";
import HomeArticlesContent from "./HomeArticlesComponents";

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

Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    })),
});

const createArticleRecord = (articleId: number, title: string) => ({
    articleId,
    authorId: 1,
    authorUsername: "author",
    authorNickname: "Author",
    authorAvatar: "",
    categoryId: null,
    categoryName: null,
    type: "ARTICLE" as const,
    title,
    summary: `${title} summary`,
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
    contentText: `${title} content`,
    contentMarkdown: null,
    contentHtml: null,
    tocJson: null,
    tags: [{ tagId: 1, name: "React" }],
    mediaList: [],
    publishedAt: "2026-05-12T08:00:00.000Z",
    createdAt: "2026-05-12T08:00:00.000Z",
    updatedAt: "2026-05-12T08:00:00.000Z",
});

const createStore = () => configureStore({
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

describe("home articles", () => {
    it("loads searched articles into the latest articles card after submit", async () => {
        mockedGetArticlesByPageApi.mockImplementation((params) => Promise.resolve({
            code: 200,
            message: "success",
            data: {
                records: params?.keyword
                    ? [createArticleRecord(2, "React search result")]
                    : [createArticleRecord(1, "Default article")],
                count: 1,
                page: 0,
                size: 5,
                hasNext: false,
            },
        } as unknown as Awaited<ReturnType<typeof getArticlesByPageApi>>));

        const store = createStore();

        render(
            <Provider store={store}>
                <MemoryRouter>
                    <ArticleSearchContent />
                    <HomeArticlesContent />
                </MemoryRouter>
            </Provider>,
        );

        expect(store.getState().homeDashboard.articleSearchKeyword).toBe("");
        expect(await screen.findByText("Default article")).toBeInTheDocument();

        await waitFor(() => {
            expect(mockedGetArticlesByPageApi).toHaveBeenCalledWith(expect.objectContaining({
                keyword: null,
            }));
        });

        const user = userEvent.setup();
        await user.type(screen.getByRole("searchbox"), "React");
        await user.click(screen.getByRole("button", { name: /搜\s*索/ }));

        await waitFor(() => {
            expect(mockedGetArticlesByPageApi).toHaveBeenLastCalledWith(expect.objectContaining({
                keyword: "React",
            }));
        });

        expect(await screen.findByText("React search result")).toBeInTheDocument();
    });

    it("loads another page when the user changes pagination", async () => {
        mockedGetArticlesByPageApi.mockImplementation((params) => Promise.resolve({
            code: 200,
            message: "success",
            data: {
                records: params?.page === 1
                    ? [createArticleRecord(6, "Second page article")]
                    : [createArticleRecord(1, "First page article")],
                count: 10,
                page: params?.page ?? 0,
                size: 5,
                hasNext: (params?.page ?? 0) < 1,
            },
        } as unknown as Awaited<ReturnType<typeof getArticlesByPageApi>>));

        const store = createStore();
        const user = userEvent.setup();
        const { container } = render(
            <Provider store={store}>
                <MemoryRouter>
                    <HomeArticlesContent />
                </MemoryRouter>
            </Provider>,
        );

        expect(await screen.findByText("First page article")).toBeInTheDocument();

        const secondPageItem = container.querySelector(".home-articles__pagination .ant-pagination-item-2");

        expect(secondPageItem).not.toBeNull();

        await user.click(secondPageItem as HTMLElement);

        await waitFor(() => {
            expect(mockedGetArticlesByPageApi).toHaveBeenLastCalledWith(expect.objectContaining({
                page: 1,
                size: 5,
            }));
        });

        expect(await screen.findByText("Second page article")).toBeInTheDocument();
    });
});
