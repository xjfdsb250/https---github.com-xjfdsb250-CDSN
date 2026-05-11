export type AgentChatData = {
    reply: string;
    conversationId: string;
};

export type AgentChatRequest = {
    message: string;
};

export type AgentArticleAssistAction = "generate" | "polish" | "summarize";

export type AgentArticleAssistRequest = {
    action: AgentArticleAssistAction;
    title?: string | null;
    content?: string | null;
    extra?: string | null;
};

export type AgentStreamEventName = "token" | "done";

export type AgentStreamEvent = {
    eventName: AgentStreamEventName;
    data: string;
};

export type AgentChatRole = "assistant" | "user";

export type AgentChatMessage = {
    id: string;
    role: AgentChatRole;
    content: string;
    isStreaming?: boolean;
    isError?: boolean;
};

export type AgentChatContext = {
    articleId?: number;
};

export type AgentChatProps = AgentChatContext & {
    openSignal?: number;
};
