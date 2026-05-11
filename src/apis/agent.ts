import { API_BASE_URL } from "@/constants";
import type { AgentArticleAssistRequest, AgentChatRequest } from "@/type";
import { request } from "@/utils/modules/request";
import { _getToken, _getTokenType } from "@/utils";

const AGENT_CHAT_STREAM_URL = `${API_BASE_URL}/agent/chat/stream`;

export function streamAgentChatApi(chatData: AgentChatRequest, signal?: AbortSignal) {
    const token = _getToken();
    const tokenType = _getTokenType();
    const headers = new Headers({
        "Content-Type": "application/json",
    });

    if (token) {
        headers.set("Authorization", `${tokenType} ${token}`);
    }

    return fetch(AGENT_CHAT_STREAM_URL, {
        method: "post",
        headers,
        body: JSON.stringify(chatData),
        signal,
    });
}

export const assistArticleAgentApi = (assistData: AgentArticleAssistRequest) => {
    return request({
        method: "post",
        url: "/agent/article/assist",
        data: assistData,
        timeout: 0,
    });
};
