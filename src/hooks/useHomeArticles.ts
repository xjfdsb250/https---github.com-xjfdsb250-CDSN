import { getArticlesByPageApi } from "@/apis/article";
import { HOME_ARTICLES_PAGE_SIZE, HOME_TEXT } from "@/constants";
import type { RootState } from "@/store";
import type { ApiResponse, ArticleData, ArticlePageData, HomeArticleCardItem } from "@/type";
import { buildResourceUrl, formatDateTime } from "@/utils";
import { message } from "antd";
import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const SUMMARY_MAX_LENGTH = 96;
const TAG_DISPLAY_COUNT = 3;

const getVisibilityLabel = (article: ArticleData) => {
    if (article.visibility === "PRIVATE") {
        return HOME_TEXT.homeArticlesPrivateVisibility;
    }

    if (article.visibility === "FOLLOWERS") {
        return HOME_TEXT.homeArticlesFollowersVisibility;
    }

    return HOME_TEXT.homeArticlesPublicVisibility;
};

const getVisibilityTagColor = (article: ArticleData) => {
    if (article.visibility === "PRIVATE") {
        return "default";
    }

    if (article.visibility === "FOLLOWERS") {
        return "gold";
    }

    return "green";
};

const formatDisplayDateTime = (value: string | null) => {
    if (!value) {
        return HOME_TEXT.homeArticlesUnknownDate;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value.slice(0, 16);
    }

    return formatDateTime(date);
};

const normalizeSummary = (article: ArticleData) => {
    const summary = article.summary || article.contentText || HOME_TEXT.homeArticlesNoSummary;

    if (summary.length <= SUMMARY_MAX_LENGTH) {
        return summary;
    }

    return `${summary.slice(0, SUMMARY_MAX_LENGTH)}...`;
};

const normalizeHomeArticle = (article: ArticleData): HomeArticleCardItem => ({
    articleId: article.articleId,
    title: article.title || HOME_TEXT.homeArticlesUntitled,
    summary: normalizeSummary(article),
    coverUrl: buildResourceUrl(article.coverUrl),
    authorName: article.authorNickname || article.authorUsername,
    typeLabel: article.type === "POST" ? HOME_TEXT.homeArticlesPostType : HOME_TEXT.homeArticlesArticleType,
    visibility: article.visibility,
    visibilityLabel: getVisibilityLabel(article),
    visibilityTagColor: getVisibilityTagColor(article),
    publishedAt: formatDisplayDateTime(article.publishedAt || article.createdAt),
    tags: article.tags.map((tag) => tag.name).filter(Boolean).slice(0, TAG_DISPLAY_COUNT),
    metricItems: [
        { label: HOME_TEXT.homeArticlesViewCountLabel, value: String(article.viewCount) },
        { label: HOME_TEXT.homeArticlesCommentCountLabel, value: String(article.commentCount) },
        { label: HOME_TEXT.homeArticlesLikeCountLabel, value: String(article.likeCount) },
    ],
});

function useHomeArticles() {
    const navigate = useNavigate();
    const articleSearchKeyword = useSelector((state: RootState) => state.homeDashboard.articleSearchKeyword);
    const [articles, setArticles] = useState<HomeArticleCardItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [total, setTotal] = useState(0);
    const [pageState, setPageState] = useState({
        keyword: articleSearchKeyword,
        page: 1,
    });
    const isSearching = Boolean(articleSearchKeyword);
    const currentPage = pageState.keyword === articleSearchKeyword ? pageState.page : 1;
    const description = isSearching
        ? HOME_TEXT.homeArticlesSearchDescription.replace("{keyword}", articleSearchKeyword)
        : HOME_TEXT.homeArticlesDescription;
    const emptyDescription = isSearching ? HOME_TEXT.homeArticlesSearchEmpty : HOME_TEXT.homeArticlesEmpty;

    useEffect(() => {
        let cancelled = false;

        const loadArticles = async () => {
            setIsLoading(true);

            try {
                const response = await getArticlesByPageApi({
                    page: currentPage - 1,
                    size: HOME_ARTICLES_PAGE_SIZE,
                    keyword: articleSearchKeyword || null,
                }) as ApiResponse<ArticlePageData>;

                if (cancelled) {
                    return;
                }

                if (response?.code !== 200) {
                    throw new Error(response?.message || HOME_TEXT.homeArticlesLoadFailed);
                }

                const publicArticles = (response.data?.records ?? []).filter((article) => article.visibility === "PUBLIC");
                setArticles(publicArticles.map(normalizeHomeArticle));
                setTotal(response.data?.count ?? 0);
            } catch (error) {
                if (!cancelled) {
                    setArticles([]);
                    setTotal(0);
                    message.error(error instanceof Error ? error.message : HOME_TEXT.homeArticlesLoadFailed);
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadArticles();

        return () => {
            cancelled = true;
        };
    }, [articleSearchKeyword, currentPage]);

    const handleArticleClick = useCallback((articleId: number) => {
        navigate(`/articles/${articleId}`);
    }, [navigate]);

    const handlePageChange = useCallback((page: number) => {
        setPageState({
            keyword: articleSearchKeyword,
            page,
        });
    }, [articleSearchKeyword]);

    return {
        text: HOME_TEXT,
        articles,
        isLoading,
        page: currentPage,
        pageSize: HOME_ARTICLES_PAGE_SIZE,
        total,
        description,
        emptyDescription,
        handleArticleClick,
        handlePageChange,
    };
}

export default useHomeArticles;
