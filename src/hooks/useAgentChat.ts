import { streamAgentChatApi } from "@/apis/agent";
import { AGENT_CHAT_TEXT } from "@/constants";
import type { AgentChatContext, AgentChatMessage, AgentStreamEvent, AgentStreamEventName } from "@/type";
import { message } from "antd";
import { useCallback, useEffect, useRef, useState } from "react";

const createMessageId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const createWelcomeMessage = (): AgentChatMessage => ({
    id: "agent-welcome",
    role: "assistant",
    content: `${AGENT_CHAT_TEXT.welcomeTitle}\n${AGENT_CHAT_TEXT.welcomeContent}`,
});

const removeEmptyLines = (content: string) => content
    .replace(/\r\n/g, "\n")
    .replace(/\n[ \t]*\n+/g, "\n")
    .replace(/^[ \t]*\n+/, "");

const normalizeFinalReply = (content: string) => removeEmptyLines(content)
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trim();

const parseAgentStreamBlock = (block: string): AgentStreamEvent | null => {
    const lines = block.split(/\r?\n/);
    let eventName: AgentStreamEventName = "token";
    const dataLines: string[] = [];

    lines.forEach((line) => {
        if (line.startsWith("event:")) {
            const nextEventName = line.slice("event:".length).trim();
            if (nextEventName === "token" || nextEventName === "done") {
                eventName = nextEventName;
            }
            return;
        }

        if (line.startsWith("data:")) {
            dataLines.push(line.slice("data:".length));
        }
    });

    if (!dataLines.length) {
        return null;
    }

    return {
        eventName,
        data: dataLines.join("\n"),
    };
};

const buildAgentPrompt = (messageContent: string, context: AgentChatContext) => {
    if (!context.articleId) {
        return messageContent;
    }

    return AGENT_CHAT_TEXT.articleContextPrompt(context.articleId, messageContent);
};

function useAgentChat(context: AgentChatContext) {
    const [isOpen, setIsOpen] = useState(false);
    const [draft, setDraft] = useState("");
    const [messages, setMessages] = useState<AgentChatMessage[]>(() => [createWelcomeMessage()]);
    const [isStreaming, setIsStreaming] = useState(false);
    const abortControllerRef = useRef<AbortController | null>(null);

    useEffect(() => {
        return () => {
            abortControllerRef.current?.abort();
        };
    }, []);

    const handleOpen = useCallback(() => {
        setIsOpen(true);
    }, []);

    const handleClose = useCallback(() => {
        setIsOpen(false);
    }, []);

    const updateDraft = useCallback((value: string) => {
        setDraft(value);
    }, []);

    const appendAssistantToken = useCallback((messageId: string, token: string) => {
        setMessages((currentMessages) => currentMessages.map((item) => (
            item.id === messageId
                ? { ...item, content: removeEmptyLines(`${item.content}${token}`) }
                : item
        )));
    }, []);

    const finishAssistantMessage = useCallback((messageId: string, content?: string) => {
        setMessages((currentMessages) => currentMessages.map((item) => {
            if (item.id !== messageId) {
                return item;
            }

            const nextContent = normalizeFinalReply(content || item.content);

            return {
                ...item,
                content: nextContent || AGENT_CHAT_TEXT.emptyReply,
                isStreaming: false,
            };
        }));
    }, []);

    const markAssistantMessageFailed = useCallback((messageId: string) => {
        setMessages((currentMessages) => currentMessages.map((item) => (
            item.id === messageId
                ? {
                    ...item,
                    content: item.content || AGENT_CHAT_TEXT.streamFailed,
                    isStreaming: false,
                    isError: true,
                }
                : item
        )));
    }, []);

    const submitMessage = useCallback(async () => {
        const messageContent = draft.trim();

        if (!messageContent) {
            message.warning(AGENT_CHAT_TEXT.messageRequired);
            return;
        }

        if (isStreaming) {
            return;
        }

        const userMessage: AgentChatMessage = {
            id: createMessageId(),
            role: "user",
            content: messageContent,
        };
        const assistantMessageId = createMessageId();
        const assistantMessage: AgentChatMessage = {
            id: assistantMessageId,
            role: "assistant",
            content: "",
            isStreaming: true,
        };
        const abortController = new AbortController();

        abortControllerRef.current = abortController;
        setDraft("");
        setIsStreaming(true);
        setMessages((currentMessages) => [...currentMessages, userMessage, assistantMessage]);

        try {
            const response = await streamAgentChatApi({
                message: buildAgentPrompt(messageContent, context),
            }, abortController.signal);

            if (!response.ok || !response.body) {
                throw new Error(AGENT_CHAT_TEXT.streamFailed);
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = "";
            let isDoneReceived = false;

            while (!isDoneReceived) {
                const { value, done } = await reader.read();

                if (done) {
                    break;
                }

                buffer += decoder.decode(value, { stream: true });
                const blocks = buffer.split(/\r?\n\r?\n/);
                buffer = blocks.pop() ?? "";

                blocks.forEach((block) => {
                    const streamEvent = parseAgentStreamBlock(block);

                    if (!streamEvent) {
                        return;
                    }

                    if (streamEvent.eventName === "done") {
                        isDoneReceived = true;
                        finishAssistantMessage(assistantMessageId, streamEvent.data);
                        return;
                    }

                    appendAssistantToken(assistantMessageId, streamEvent.data);
                });
            }

            if (!isDoneReceived && buffer.trim()) {
                const streamEvent = parseAgentStreamBlock(buffer);
                if (streamEvent?.eventName === "done") {
                    finishAssistantMessage(assistantMessageId, streamEvent.data);
                    isDoneReceived = true;
                }
            }

            if (!isDoneReceived) {
                finishAssistantMessage(assistantMessageId);
            }
        } catch (error) {
            if (!abortController.signal.aborted) {
                markAssistantMessageFailed(assistantMessageId);
                message.error(error instanceof Error ? error.message : AGENT_CHAT_TEXT.streamFailed);
            }
        } finally {
            if (abortControllerRef.current === abortController) {
                abortControllerRef.current = null;
            }
            setIsStreaming(false);
        }
    }, [appendAssistantToken, context, draft, finishAssistantMessage, isStreaming, markAssistantMessageFailed]);

    const stopStreaming = useCallback(() => {
        abortControllerRef.current?.abort();
        abortControllerRef.current = null;
        setIsStreaming(false);
        setMessages((currentMessages) => currentMessages.map((item) => (
            item.isStreaming ? { ...item, isStreaming: false } : item
        )));
    }, []);

    const clearMessages = useCallback(() => {
        stopStreaming();
        setMessages([createWelcomeMessage()]);
    }, [stopStreaming]);

    return {
        text: AGENT_CHAT_TEXT,
        isOpen,
        draft,
        messages,
        isStreaming,
        hasArticleContext: Boolean(context.articleId),
        handleOpen,
        handleClose,
        updateDraft,
        submitMessage,
        stopStreaming,
        clearMessages,
    };
}

export default useAgentChat;
