import { getArticlesByPageApi, getMyArticlesByPageApi } from "@/apis/article";
import { getRelationshipStatusApi } from "@/apis/social";
import { ARTICLE_TEXT, COMMON_TEXT, USER_SPACE_TEXT } from "@/constants";
import type {
    ApiResponse,
    ArticleData,
    ArticleEditableStatus,
    ArticlePageData,
    SocialRelationData,
    UserSpaceArticleCardItem,
    UserSpaceArticleMode,
} from "@/type";
import { buildResourceUrl, formatDateTime, useUserInfo } from "@/utils";
import { message } from "antd";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const USER_SPACE_ARTICLE_PAGE_SIZE = 6;
const SUMMARY_MAX_LENGTH = 120;

const formatDisplayDateTime = (value: string | null) => {
    if (!value) {
        return USER_SPACE_TEXT.unknownDate;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value.slice(0, 16);
    }

    return formatDateTime(date);
};

const normalizeSummary = (article: ArticleData) => {
    const summary = article.summary || article.contentText || USER_SPACE_TEXT.noSummary;

    if (summary.length <= SUMMARY_MAX_LENGTH) {
        return summary;
    }

    return `${summary.slice(0, SUMMARY_MAX_LENGTH)}...`;
};

const getVisibilityLabel = (article: ArticleData) => {
    if (article.visibility === "PRIVATE") {
        return USER_SPACE_TEXT.privateVisibility;
    }

    if (article.visibility === "FOLLOWERS") {
        return USER_SPACE_TEXT.followersVisibility;
    }

    return USER_SPACE_TEXT.publicVisibility;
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

const normalizeArticleCard = (article: ArticleData): UserSpaceArticleCardItem => {
    const isDraft = article.status === ARTICLE_TEXT.draftStatus;
    const articleDate = isDraft ? article.updatedAt : article.publishedAt || article.createdAt;

    return {
        articleId: article.articleId,
        title: article.title || USER_SPACE_TEXT.untitledArticle,
        summary: normalizeSummary(article),
        coverUrl: buildResourceUrl(article.coverUrl),
        typeLabel: article.type === "POST" ? USER_SPACE_TEXT.postType : USER_SPACE_TEXT.articleType,
        statusLabel: isDraft ? USER_SPACE_TEXT.draftStatus : USER_SPACE_TEXT.publishedStatus,
        visibility: article.visibility,
        visibilityLabel: getVisibilityLabel(article),
        visibilityTagColor: getVisibilityTagColor(article),
        publishedAt: formatDisplayDateTime(articleDate),
        tags: article.tags.map((tag) => tag.name).filter(Boolean),
        metricItems: [
            { label: USER_SPACE_TEXT.viewCountLabel, value: String(article.viewCount) },
            { label: USER_SPACE_TEXT.commentCountLabel, value: String(article.commentCount) },
            { label: USER_SPACE_TEXT.likeCountLabel, value: String(article.likeCount) },
            { label: USER_SPACE_TEXT.favoriteCountLabel, value: String(article.favoriteCount) },
        ],
    };
};

const getArticleStatusByMode = (mode: UserSpaceArticleMode): ArticleEditableStatus => {
    return mode === "draft" ? ARTICLE_TEXT.draftStatus : ARTICLE_TEXT.publishedStatus;
};

const filterVisibleArticles = (
    articles: ArticleData[],
    isSelfSpace: boolean,
    canViewFollowerArticles: boolean,
) => {
    if (isSelfSpace) {
        return articles;
    }

    return articles.filter((article) => {
        if (article.visibility === "PUBLIC") {
            return true;
        }

        return article.visibility === "FOLLOWERS" && canViewFollowerArticles;
    });
};

type UseUserSpaceArticlesParams = {
    profileUserId?: number;
    isSelfSpace: boolean;
};

function useUserSpaceArticles({ profileUserId, isSelfSpace }: UseUserSpaceArticlesParams) {
    const navigate = useNavigate();
    const { ifLogin } = useUserInfo();
    const [mode, setMode] = useState<UserSpaceArticleMode>("published");
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(USER_SPACE_ARTICLE_PAGE_SIZE);
    const [total, setTotal] = useState(0);
    const [articles, setArticles] = useState<UserSpaceArticleCardItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [canViewFollowerArticles, setCanViewFollowerArticles] = useState(false);

    const effectiveMode = isSelfSpace ? mode : "published";

    useEffect(() => {
        if (isSelfSpace || !profileUserId || !ifLogin) {
            setCanViewFollowerArticles(false);
            return;
        }

        let cancelled = false;

        getRelationshipStatusApi(profileUserId)
            .then((response: ApiResponse<SocialRelationData>) => {
                if (cancelled) {
                    return;
                }

                if (response?.code === 200) {
                    const relation = response.data;
                    setCanViewFollowerArticles(Boolean(relation?.iFollow || relation?.isFriend));
                    return;
                }

                setCanViewFollowerArticles(false);
            })
            .catch(() => {
                if (!cancelled) {
                    setCanViewFollowerArticles(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [ifLogin, isSelfSpace, profileUserId]);

    useEffect(() => {
        if (!profileUserId) {
            return;
        }

        let cancelled = false;
        const requestPage = page - 1;

        void Promise.resolve().then(() => {
            if (!cancelled) {
                setIsLoading(true);
            }
        });

        const requestPromise = isSelfSpace
            ? getMyArticlesByPageApi({
                page: requestPage,
                size: pageSize,
                status: getArticleStatusByMode(effectiveMode),
            }) as Promise<ApiResponse<ArticlePageData>>
            : getArticlesByPageApi({
                page: requestPage,
                size: pageSize,
                authorId: profileUserId,
            }) as Promise<ApiResponse<ArticlePageData>>;

        requestPromise
            .then((response) => {
                if (cancelled) {
                    return;
                }

                if (response?.code !== 200) {
                    throw new Error(response?.message || COMMON_TEXT.requestFailed);
                }

                const pageData = response.data;
                const records = pageData?.records ?? [];
                const visibleRecords = filterVisibleArticles(records, isSelfSpace, canViewFollowerArticles);

                setArticles(visibleRecords.map(normalizeArticleCard));
                setTotal(visibleRecords.length < records.length ? visibleRecords.length : pageData?.count ?? 0);
            })
            .catch((error) => {
                if (!cancelled) {
                    setArticles([]);
                    setTotal(0);
                    message.error(error instanceof Error ? error.message : COMMON_TEXT.requestFailed);
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setIsLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [canViewFollowerArticles, effectiveMode, isSelfSpace, page, pageSize, profileUserId]);

    const handleModeChange = useCallback((nextMode: UserSpaceArticleMode) => {
        setMode(nextMode);
        setPage(1);
    }, []);

    const handlePageChange = useCallback((nextPage: number, nextPageSize: number) => {
        setPage(nextPage);
        setPageSize(nextPageSize);
    }, []);

    const handleArticleClick = useCallback((articleId: number) => {
        const nextPath = isSelfSpace && effectiveMode === "draft"
            ? `/articles/${articleId}/update`
            : `/articles/${articleId}`;

        navigate(nextPath);
    }, [effectiveMode, isSelfSpace, navigate]);

    const emptyDescription = useMemo(() => {
        return effectiveMode === "draft" ? USER_SPACE_TEXT.draftEmptyDescription : USER_SPACE_TEXT.publishedEmptyDescription;
    }, [effectiveMode]);

    return {
        mode: effectiveMode,
        articles: profileUserId ? articles : [],
        isLoading,
        page,
        pageSize,
        total: profileUserId ? total : 0,
        emptyDescription,
        handleModeChange,
        handlePageChange,
        handleArticleClick,
    };
}

export default useUserSpaceArticles;
