import { request } from "@/utils";
import type { publishGuestBookMessage } from "@/type";

export const publishGuestBookMessageApi = (messageData: publishGuestBookMessage) => {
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