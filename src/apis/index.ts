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
    getFollowingsApi,
    getFollowersApi,
    getRelationshipStatusApi,
    getRelationsCountApi,
}