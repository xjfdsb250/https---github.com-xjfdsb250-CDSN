import { request } from "@/utils/modules/request";
import type {
    CreateArticleRequest,
    GetArticleCommentsByPageParams,
    GetArticlesByPageParams,
    GetMyArticlesByPageParams,
    PublishArticleCommentRequest,
    ReportArticleCommentRequest,
    ReportArticleRequest,
    UpdateArticleRequest,
} from "@/type";

export const createArticleApi = (articleData: CreateArticleRequest) => {
    return request({
        method: "post",
        url: "/articles",
        data: articleData,
    });
};

export const uploadArticleCoverApi = (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    return request({
        method: "post",
        url: "/articles/upload-cover",
        data: formData,
    });
};

export const uploadArticleContentImageApi = (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    return request({
        method: "post",
        url: "/articles/upload-content-image",
        data: formData,
    });
};

export const updateArticleApi = (articleId: number, articleData: UpdateArticleRequest) => {
    return request({
        method: "put",
        url: `/articles/${articleId}`,
        data: articleData,
    });
};

export const getArticlesByPageApi = (params?: GetArticlesByPageParams) => {
    return request({
        method: "get",
        url: "/articles",
        params,
    });
};

export const getMyArticlesByPageApi = (params?: GetMyArticlesByPageParams) => {
    return request({
        method: "get",
        url: "/articles/me",
        params,
    });
};

export const getArticleDetailApi = (articleId: number) => {
    return request({
        method: "get",
        url: `/articles/${articleId}`,
    });
};

export const deleteArticleApi = (articleId: number) => {
    return request({
        method: "delete",
        url: `/articles/${articleId}`,
    });
};

export const setArticleLikedApi = (articleId: number) => {
    return request({
        method: "post",
        url: `/articles/${articleId}/like`,
    });
};

export const setArticleUnlikedApi = (articleId: number) => {
    return request({
        method: "delete",
        url: `/articles/${articleId}/like`,
    });
};

export const setArticleFavoritedApi = (articleId: number) => {
    return request({
        method: "post",
        url: `/articles/${articleId}/favorite`,
    });
};

export const setArticleUnfavoritedApi = (articleId: number) => {
    return request({
        method: "delete",
        url: `/articles/${articleId}/favorite`,
    });
};

export const reportArticleApi = (articleId: number, reportData: ReportArticleRequest) => {
    return request({
        method: "post",
        url: `/articles/${articleId}/report`,
        data: reportData,
    });
};

export const publishArticleCommentApi = (articleId: number, commentData: PublishArticleCommentRequest) => {
    return request({
        method: "post",
        url: `/articles/${articleId}/comments`,
        data: commentData,
    });
};

export const getArticleCommentsByPageApi = (articleId: number, params?: GetArticleCommentsByPageParams) => {
    return request({
        method: "get",
        url: `/articles/${articleId}/comments`,
        params,
    });
};

export const getArticleCommentRepliesByPageApi = (commentId: number, params?: GetArticleCommentsByPageParams) => {
    return request({
        method: "get",
        url: `/articles/comments/${commentId}/replies`,
        params,
    });
};

export const setArticleCommentLikedApi = (commentId: number) => {
    return request({
        method: "post",
        url: `/articles/comments/${commentId}/like`,
    });
};

export const setArticleCommentUnlikedApi = (commentId: number) => {
    return request({
        method: "delete",
        url: `/articles/comments/${commentId}/like`,
    });
};

export const reportArticleCommentApi = (commentId: number, reportData: ReportArticleCommentRequest) => {
    return request({
        method: "post",
        url: `/articles/comments/${commentId}/report`,
        data: reportData,
    });
};

export const getArticleCategoriesApi = () => {
    return request({
        method: "get",
        url: "/articles/categories",
    });
};

export const getArticleTagsApi = () => {
    return request({
        method: "get",
        url: "/articles/tags",
    });
};
