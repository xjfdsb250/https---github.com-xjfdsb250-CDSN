import {
    createArticleApi,
    deleteArticleApi,
    getArticleCategoriesApi,
    getArticleCommentRepliesByPageApi,
    getArticleCommentsByPageApi,
    getArticleDetailApi,
    getArticleTagsApi,
    getArticlesByPageApi,
    getMyArticlesByPageApi,
    publishArticleCommentApi,
    reportArticleApi,
    reportArticleCommentApi,
    setArticleCommentLikedApi,
    setArticleCommentUnlikedApi,
    setArticleFavoritedApi,
    setArticleLikedApi,
    setArticleUnfavoritedApi,
    setArticleUnlikedApi,
    updateArticleApi,
    uploadArticleContentImageApi,
    uploadArticleCoverApi,
} from "./article";

import {
    assistArticleAgentApi,
    streamAgentChatApi,
} from "./agent";

import {
    loginApi, getUserInfoApi, sendEmailCodeApi, logoutApi,
    registerApi, getInfoByIdApi, searchUsersByPageApi
} from "./user";

import {
    updateProfileApi, updatePasswordApi,
    uploadAvatarApi, setDefaultAvatarApi, getDefaultAvatarsApi, getAvatarHistoryByIdApi, setHistoryAvatarApi
} from "./settings";
import {
    publishGuestBookMessageApi,
    getGuestBookMessagesByPageApi,
    getMessagesReplyByPageApi,
    getGuestMessageDetailApi,
    getGuestMessagesNumApi,
    setMessageLikedApi,
    setMessageUnlikedApi,
    deleteGuestMessageApi,
    pinGuestMessageApi,
    unpinGuestMessageApi,
} from "./guestBook";

import {
    followUserApi,
    unfollowUserApi,
    getFriendsApi,
    getFollowingsApi,
    getFollowersApi,
    getRelationshipStatusApi,
    getRelationsCountApi,
} from "./social";
import {
    closeNotificationsStreamingApi,
    deleteAllNotificationsApi,
    deleteNotificationApi,
    getFriendsRequestsApi,
    getNotificationsByPageApi,
    getNotificationsStreamingApi,
    getUnreadNotificationsCountApi,
    setReadAllNotificationsApi,
    setReadNotificationApi,
    readAllBoardsByIdApi,
} from "./notifications";

export {
    assistArticleAgentApi,
    streamAgentChatApi,
};

export {
    createArticleApi,
    deleteArticleApi,
    getArticleCategoriesApi,
    getArticleCommentRepliesByPageApi,
    getArticleCommentsByPageApi,
    getArticleDetailApi,
    getArticleTagsApi,
    getArticlesByPageApi,
    getMyArticlesByPageApi,
    publishArticleCommentApi,
    reportArticleApi,
    reportArticleCommentApi,
    setArticleCommentLikedApi,
    setArticleCommentUnlikedApi,
    setArticleFavoritedApi,
    setArticleLikedApi,
    setArticleUnfavoritedApi,
    setArticleUnlikedApi,
    updateArticleApi,
    uploadArticleContentImageApi,
    uploadArticleCoverApi,
};

export {
    publishGuestBookMessageApi,
    getGuestBookMessagesByPageApi,
    getMessagesReplyByPageApi,
    getGuestMessageDetailApi,
    getGuestMessagesNumApi,
    setMessageLikedApi,
    setMessageUnlikedApi,
    deleteGuestMessageApi,
    pinGuestMessageApi,
    unpinGuestMessageApi,
};

export {
    loginApi,
    getUserInfoApi,
    sendEmailCodeApi,
    logoutApi,
    registerApi,
    getInfoByIdApi,
    updateProfileApi,
    updatePasswordApi,
    uploadAvatarApi,
    setDefaultAvatarApi,
    getDefaultAvatarsApi,
    getAvatarHistoryByIdApi,
    setHistoryAvatarApi,
    searchUsersByPageApi
};

export {
    followUserApi,
    unfollowUserApi,
    getFriendsApi,
    closeNotificationsStreamingApi,
    deleteAllNotificationsApi,
    deleteNotificationApi,
    getFriendsRequestsApi,
    getNotificationsByPageApi,
    getNotificationsStreamingApi,
    getUnreadNotificationsCountApi,
    setReadAllNotificationsApi,
    setReadNotificationApi,
    getFollowingsApi,
    getFollowersApi,
    getRelationshipStatusApi,
    getRelationsCountApi,
    readAllBoardsByIdApi
}
