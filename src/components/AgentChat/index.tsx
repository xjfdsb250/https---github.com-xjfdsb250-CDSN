import useAgentChat from "@/hooks/useAgentChat";
import type { AgentChatProps } from "@/type";
import {
    ClearOutlined,
    MessageTwoTone,
    RobotOutlined,
    SendOutlined,
    StopOutlined,
    UserOutlined,
} from "@ant-design/icons";
import { Avatar, Button, Drawer, FloatButton, Input } from "antd";
import { useEffect, useRef } from "react";
import "./index.scss";

const { TextArea } = Input;

function AgentChat(props: AgentChatProps) {
    const {
        text,
        isOpen,
        draft,
        messages,
        isStreaming,
        handleOpen,
        handleClose,
        updateDraft,
        submitMessage,
        stopStreaming,
        clearMessages,
    } = useAgentChat(props);
    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        messagesEndRef.current?.scrollIntoView({ block: "end" });
    }, [isOpen, messages]);

    useEffect(() => {
        if (!props.openSignal) {
            return;
        }

        handleOpen();
    }, [handleOpen, props.openSignal]);

    return (
        <>
            <FloatButton
                className="agent-chat-float-button"
                icon={<MessageTwoTone />}
                onClick={handleOpen}
            />

            <Drawer
                className="agent-chat-drawer"
                width={400}
                open={isOpen}
                onClose={handleClose}
                title={<span className="agent-chat__title">{text.drawerTitle}</span>}
                extra={(
                    <Button type="text" icon={<ClearOutlined />} onClick={clearMessages}>
                        {text.clearButton}
                    </Button>
                )}
            >
                <div className="agent-chat">
                    <div className="agent-chat__messages">
                        {messages.map((item) => (
                            <article
                                key={item.id}
                                className={[
                                    "agent-chat__message",
                                    `agent-chat__message--${item.role}`,
                                    item.isError ? "is-error" : "",
                                ].filter(Boolean).join(" ")}
                            >
                                <Avatar
                                    className="agent-chat__avatar"
                                    icon={item.role === "assistant" ? <RobotOutlined /> : <UserOutlined />}
                                />
                                <div className="agent-chat__bubble">
                                    {item.content ? (
                                        <span>{item.content}</span>
                                    ) : (
                                        <span className="agent-chat__streaming-text">{text.sendingButton}</span>
                                    )}
                                    {item.isStreaming ? <i className="agent-chat__cursor" /> : null}
                                </div>
                            </article>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="agent-chat__composer">
                        <div className="agent-chat__composer-panel">
                            <TextArea
                                className="agent-chat__command-input"
                                value={draft}
                                maxLength={text.messageMaxLength}
                                autoSize={{ minRows: 3, maxRows: 5 }}
                                placeholder={text.inputPlaceholder}
                                disabled={isStreaming}
                                onChange={(event) => updateDraft(event.target.value)}
                                onPressEnter={(event) => {
                                    if (event.shiftKey) {
                                        return;
                                    }

                                    event.preventDefault();
                                    void submitMessage();
                                }}
                            />
                            {isStreaming ? (
                                <Button
                                    type="text"
                                    shape="circle"
                                    className="agent-chat__send-button"
                                    icon={<StopOutlined />}
                                    aria-label={text.stopButton}
                                    onClick={stopStreaming}
                                />
                            ) : (
                                <Button
                                    type="text"
                                    shape="circle"
                                    className="agent-chat__send-button"
                                    icon={<SendOutlined />}
                                    aria-label={text.sendButton}
                                    disabled={!draft.trim()}
                                    onClick={() => {
                                        void submitMessage();
                                    }}
                                />
                            )}
                        </div>
                    </div>
                </div>
            </Drawer>
        </>
    );
}

export default AgentChat;
