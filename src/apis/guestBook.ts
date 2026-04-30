import { request } from "@/utils/modules/request";
import type { PublishGuestBookMessageRequest } from "@/type";

export const publishGuestBookMessageApi = (messageData: PublishGuestBookMessageRequest) => {
    return request({
        method: "post",
        url: "/board/messages",
        data: messageData,
    });
};

export const getGuestBookMessagesByPageApi = (boardOwnerId: number, page: number, size: number) => {
    return request({
        method: "get",
        url: `/board/${boardOwnerId}/messages`,
        params: {
            page,
            size
        }
    });
};

export const getMessagesReplyByPageApi = (messageId: number, page: number, size: number) => {
    return request({
        method: "get",
        url: `/board/messages/${messageId}/replies`,
        params: {
            page,
            size
        }
    });
};

export const getGuestMessageDetailApi = (messageId: number) => {
    return request({
        method: "get",
        url: `/board/messages/${messageId}`,
    });
};

export const getGuestMessagesNumApi = (boardOwnerId: number) => {
    return request({
        method: "get",
        url: `/board/${boardOwnerId}/messages/count`,
    });
}

export const setMessageLikedApi = (messageId: number) => {
    return request({
        method: "post",
        url: `/board/messages/${messageId}/like`
    });
};

export const setMessageUnlikedApi = (messageId: number) => {
    return request({
        method: "delete",
        url: `/board/messages/${messageId}/like`
    });
}

export const deleteGuestMessageApi = (messageId: number) => {
    return request({
        method: "delete",
        url: `/board/messages/${messageId}`,
    });
};

export const pinGuestMessageApi = (messageId: number) => {
    return request({
        method: "post",
        url: `/board/messages/${messageId}/pin`
    });
};

export const unpinGuestMessageApi = (messageId: number) => {
    return request({
        method: "delete",
        url: `/board/messages/${messageId}/pin`
    });
};
