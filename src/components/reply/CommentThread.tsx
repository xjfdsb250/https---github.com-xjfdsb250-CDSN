import type { GuestBookMessageItem, GuestBookReplyItem } from "@/type";
import { CommentOutlined, DeleteOutlined, DownOutlined, HeartFilled, HeartOutlined, MessageOutlined, PushpinFilled, PushpinOutlined, UpOutlined } from "@ant-design/icons";
import { Avatar, Button, Empty, Input, Pagination, Spin } from "antd";
import ReplyItem from "./ReplyItem";
import "./CommentThread.scss";

type ReplyPanelData = {
    items: GuestBookReplyItem[];
    page: number;
    size: number;
    total: number;
    expanded: boolean;
    loading: boolean;
};

type CommentThreadText = {
    emptyDescription: string;
    replyEmptyDescription: string;
    likeLabel: string;
    unlikeLabel: string;
    pinLabel: string;
    unpinLabel: string;
    deleteLabel: string;
    pinnedTag: string;
    commentLabel: string;
    replyPlaceholder: string;
    nestedReplyPlaceholder: string;
    replyButton: string;
    replyingButton: string;
    replyToLabel: string;
    replyCountLabel: (count: number) => string;
    showReplies: string;
    hideReplies: string;
};

type CommentThreadProps = {
    loading: boolean;
    messages: GuestBookMessageItem[];
    messagePage: number;
    messagePageSize: number;
    messageTotal: number;
    maxLength: number;
    text: CommentThreadText;
    canManageMessages: boolean;
    canDeleteMessage: (messageItem: GuestBookMessageItem) => boolean;
    replyStateMap: Record<number, ReplyPanelData | undefined>;
    messageLikeLoadingMap: Record<number, boolean>;
    messagePinLoadingMap: Record<number, boolean>;
    messageDeleteLoadingMap: Record<number, boolean>;
    replyDraftMap: Record<number, string>;
    replyComposerOpenMap: Record<number, boolean>;
    replySubmittingMap: Record<number, boolean>;
    replyLikeLoadingMap: Record<number, boolean>;
    nestedReplyDraftMap: Record<number, string>;
    nestedReplyComposerOpenMap: Record<number, boolean>;
    nestedReplySubmittingMap: Record<number, boolean>;
    onToggleMessageLike: (messageId: number) => void;
    onToggleMessagePinned: (messageId: number) => void;
    onDeleteMessage: (messageId: number) => void;
    onToggleReplyComposer: (messageId: number) => void;
    onUpdateReplyDraft: (messageId: number, value: string) => void;
    onSubmitReply: (messageId: number) => void;
    onToggleReplies: (messageId: number) => void;
    onChangeMessagePage: (page: number, pageSize: number) => void;
    onChangeReplyPage: (messageId: number, page: number, pageSize: number) => void;
    onToggleReplyLike: (messageId: number, replyId: number) => void;
    onToggleNestedReplyComposer: (replyId: number) => void;
    onUpdateNestedReplyDraft: (replyId: number, value: string) => void;
    onSubmitNestedReply: (messageId: number, parentReplyId: number) => void;
};

function CommentThread({
    loading,
    messages,
    messagePage,
    messagePageSize,
    messageTotal,
    maxLength,
    text,
    canManageMessages,
    canDeleteMessage,
    replyStateMap,
    messageLikeLoadingMap,
    messagePinLoadingMap,
    messageDeleteLoadingMap,
    replyDraftMap,
    replyComposerOpenMap,
    replySubmittingMap,
    replyLikeLoadingMap,
    nestedReplyDraftMap,
    nestedReplyComposerOpenMap,
    nestedReplySubmittingMap,
    onToggleMessageLike,
    onToggleMessagePinned,
    onDeleteMessage,
    onToggleReplyComposer,
    onUpdateReplyDraft,
    onSubmitReply,
    onToggleReplies,
    onChangeMessagePage,
    onChangeReplyPage,
    onToggleReplyLike,
    onToggleNestedReplyComposer,
    onUpdateNestedReplyDraft,
    onSubmitNestedReply,
}: CommentThreadProps) {
    const replyItemText = {
        replyToLabel: text.replyToLabel,
        commentLabel: text.commentLabel,
        likeLabel: text.likeLabel,
        unlikeLabel: text.unlikeLabel,
        replyPlaceholder: text.nestedReplyPlaceholder,
        replyButton: text.replyButton,
        replyingButton: text.replyingButton,
    };

    return (
        <Spin spinning={loading}>
            {messages.length ? (
                <>
                    <div className="comment-thread">
                        {messages.map((messageItem) => {
                            const replyState = replyStateMap[messageItem.messageId];
                            const hasReplies = messageItem.replyCount > 0;
                            const isReplyComposerOpen = Boolean(replyComposerOpenMap[messageItem.messageId]);
                            const replyDraft = replyDraftMap[messageItem.messageId] ?? "";
                            const replySubmitting = Boolean(replySubmittingMap[messageItem.messageId]);
                            const messageLikeLoading = Boolean(messageLikeLoadingMap[messageItem.messageId]);
                            const messagePinLoading = Boolean(messagePinLoadingMap[messageItem.messageId]);
                            const messageDeleteLoading = Boolean(messageDeleteLoadingMap[messageItem.messageId]);
                            const messageManageLoading = messagePinLoading || messageDeleteLoading;
                            const canPinCurrentMessage = canManageMessages;
                            const canDeleteCurrentMessage = canDeleteMessage(messageItem);
                            const replyAuthorNameMap = new Map(
                                (replyState?.items ?? []).map((reply) => [reply.messageId, reply.authorName])
                            );

                            return (
                                <article key={messageItem.messageId} className="comment-thread__message-item">
                                    <div className="comment-thread__message-avatar">
                                        {messageItem.authorAvatar ? (
                                            <Avatar src={messageItem.authorAvatar} alt={messageItem.authorName} size={48} />
                                        ) : (
                                            <Avatar size={48}>{messageItem.authorName.slice(0, 1).toUpperCase()}</Avatar>
                                        )}
                                    </div>
                                    <div className="comment-thread__message-content">
                                        <div className="comment-thread__message-meta">
                                            <div className="comment-thread__message-meta-main">
                                                <strong>{messageItem.authorName}</strong>
                                                <span>{messageItem.createdAt}</span>
                                                {messageItem.pinned ? <span className="comment-thread__message-tag">{text.pinnedTag}</span> : null}
                                            </div>
                                            <div className="comment-thread__message-actions">
                                                {canPinCurrentMessage || canDeleteCurrentMessage ? (
                                                    <div className="comment-thread__message-manage">
                                                        {canPinCurrentMessage ? (
                                                            <button
                                                                type="button"
                                                                className={`comment-thread__message-manage-action${messageItem.pinned ? " is-active" : ""}`}
                                                                onClick={() => onToggleMessagePinned(messageItem.messageId)}
                                                                disabled={messageManageLoading}
                                                                aria-label={messageItem.pinned ? text.unpinLabel : text.pinLabel}
                                                            >
                                                                {messagePinLoading ? (
                                                                    <span className="comment-thread__message-manage-spinner" />
                                                                ) : messageItem.pinned ? (
                                                                    <PushpinFilled />
                                                                ) : (
                                                                    <PushpinOutlined />
                                                                )}
                                                            </button>
                                                        ) : null}
                                                        {canDeleteCurrentMessage ? (
                                                            <button
                                                                type="button"
                                                                className="comment-thread__message-manage-action is-danger"
                                                                onClick={() => onDeleteMessage(messageItem.messageId)}
                                                                disabled={messageManageLoading}
                                                                aria-label={text.deleteLabel}
                                                            >
                                                                {messageDeleteLoading ? <span className="comment-thread__message-manage-spinner" /> : <DeleteOutlined />}
                                                            </button>
                                                        ) : null}
                                                    </div>
                                                ) : null}
                                                <div className="comment-thread__message-actions-main">
                                                    <button
                                                        type="button"
                                                        className={`comment-thread__message-action${messageItem.likedByMe ? " is-active" : ""}`}
                                                        onClick={() => onToggleMessageLike(messageItem.messageId)}
                                                        disabled={messageLikeLoading}
                                                        aria-label={messageItem.likedByMe ? text.unlikeLabel : text.likeLabel}
                                                    >
                                                        {messageItem.likedByMe ? <HeartFilled /> : <HeartOutlined />}
                                                        <span>{messageItem.likeCount}</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className={`comment-thread__message-action${isReplyComposerOpen ? " is-active" : ""}`}
                                                        onClick={() => onToggleReplyComposer(messageItem.messageId)}
                                                        aria-label={text.commentLabel}
                                                    >
                                                        <CommentOutlined />
                                                        <span>{messageItem.replyCount}</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                        <p>{messageItem.content}</p>

                                        <div className={`comment-thread__composer-collapse${isReplyComposerOpen ? " is-open" : ""}`}>
                                            <div className="comment-thread__composer-collapse-inner">
                                                <div className="comment-thread__composer">
                                                    <Input.TextArea
                                                        value={replyDraft}
                                                        onChange={(event) => onUpdateReplyDraft(messageItem.messageId, event.target.value)}
                                                        placeholder={text.replyPlaceholder}
                                                        autoSize={{ minRows: 2, maxRows: 4 }}
                                                        maxLength={maxLength}
                                                    />
                                                    <div className="comment-thread__composer-actions">
                                                        <Button
                                                            type="primary"
                                                            size="small"
                                                            onClick={() => onSubmitReply(messageItem.messageId)}
                                                            loading={replySubmitting}
                                                            disabled={!replyDraft.trim()}
                                                        >
                                                            {replySubmitting ? text.replyingButton : text.replyButton}
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {hasReplies ? (
                                            <div className="comment-thread__reply-panel">
                                                <button
                                                    type="button"
                                                    className="comment-thread__reply-toggle"
                                                    onClick={() => onToggleReplies(messageItem.messageId)}
                                                >
                                                    <MessageOutlined />
                                                    <span>{text.replyCountLabel(messageItem.replyCount)}</span>
                                                    <span>{replyState?.expanded ? text.hideReplies : text.showReplies}</span>
                                                    {replyState?.expanded ? <UpOutlined /> : <DownOutlined />}
                                                </button>

                                                <div className={`comment-thread__reply-list-collapse${replyState?.expanded ? " is-open" : ""}`}>
                                                    <div className="comment-thread__reply-list-collapse-inner">
                                                        {replyState ? (
                                                            <div className="comment-thread__reply-list-wrap">
                                                                <Spin spinning={replyState.loading}>
                                                                    {replyState.items.length ? (
                                                                        <>
                                                                            <div className="comment-thread__reply-list">
                                                                                {replyState.items.map((reply) => {
                                                                                    const replyToName = reply.parentId && reply.parentId !== messageItem.messageId
                                                                                        ? (reply.replyToName || (replyAuthorNameMap.get(reply.parentId) ?? ""))
                                                                                        : "";

                                                                                    return (
                                                                                        <ReplyItem
                                                                                            key={reply.messageId}
                                                                                            reply={reply}
                                                                                            replyToName={replyToName}
                                                                                            text={replyItemText}
                                                                                            likeLoading={Boolean(replyLikeLoadingMap[reply.messageId])}
                                                                                            composerOpen={Boolean(nestedReplyComposerOpenMap[reply.messageId])}
                                                                                            composerDraft={nestedReplyDraftMap[reply.messageId] ?? ""}
                                                                                            composerSubmitting={Boolean(nestedReplySubmittingMap[reply.messageId])}
                                                                                            maxLength={maxLength}
                                                                                            onToggleLike={() => onToggleReplyLike(messageItem.messageId, reply.messageId)}
                                                                                            onToggleComposer={() => onToggleNestedReplyComposer(reply.messageId)}
                                                                                            onComposerChange={(value) => onUpdateNestedReplyDraft(reply.messageId, value)}
                                                                                            onSubmitComposer={() => onSubmitNestedReply(messageItem.messageId, reply.messageId)}
                                                                                        />
                                                                                    );
                                                                                })}
                                                                            </div>
                                                                            {replyState.total > replyState.size ? (
                                                                                <div className="comment-thread__reply-pagination">
                                                                                    <Pagination
                                                                                        current={replyState.page}
                                                                                        pageSize={replyState.size}
                                                                                        total={replyState.total}
                                                                                        size="small"
                                                                                        showSizeChanger={false}
                                                                                        onChange={(page, pageSize) => {
                                                                                            onChangeReplyPage(messageItem.messageId, page, pageSize);
                                                                                        }}
                                                                                    />
                                                                                </div>
                                                                            ) : null}
                                                                        </>
                                                                    ) : (
                                                                        <div className="comment-thread__reply-empty">
                                                                            <Empty description={text.replyEmptyDescription} image={Empty.PRESENTED_IMAGE_SIMPLE} />
                                                                        </div>
                                                                    )}
                                                                </Spin>
                                                            </div>
                                                        ) : null}
                                                    </div>
                                                </div>
                                            </div>
                                        ) : null}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                    {messageTotal > messagePageSize ? (
                        <div className="comment-thread__pagination">
                            <Pagination
                                current={messagePage}
                                pageSize={messagePageSize}
                                total={messageTotal}
                                showSizeChanger={false}
                                onChange={onChangeMessagePage}
                            />
                        </div>
                    ) : null}
                </>
            ) : (
                <div className="comment-thread__empty">
                    <Empty description={text.emptyDescription} />
                </div>
            )}
        </Spin>
    );
}

export default CommentThread;
