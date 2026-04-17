import {
    loginApi, getUserInfoApi, sendEmailCodeApi, logoutApi,
    registerApi, getInfoByIdApi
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
};
