import type { GuestBookMessage, GuestBookReply } from "@/type";
import { CommentOutlined, DownOutlined, HeartFilled, HeartOutlined, MessageOutlined, UpOutlined } from "@ant-design/icons";
import { Avatar, Button, Empty, Input, Pagination, Spin } from "antd";
import ReplyItem from "./ReplyItem";
import "./CommentThread.scss";

type ReplyPanelData = {
    items: GuestBookReply[];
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
    messages: GuestBookMessage[];
    messagePage: number;
    messagePageSize: number;
    messageTotal: number;
    maxLength: number;
    text: CommentThreadText;
    replyStateMap: Record<number, ReplyPanelData | undefined>;
    messageLikeLoadingMap: Record<number, boolean>;
    replyDraftMap: Record<number, string>;
    replyComposerOpenMap: Record<number, boolean>;
    replySubmittingMap: Record<number, boolean>;
    replyLikeLoadingMap: Record<number, boolean>;
    nestedReplyDraftMap: Record<number, string>;
    nestedReplyComposerOpenMap: Record<number, boolean>;
    nestedReplySubmittingMap: Record<number, boolean>;
    onToggleMessageLike: (messageId: number) => void;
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
    replyStateMap,
    messageLikeLoadingMap,
    replyDraftMap,
    replyComposerOpenMap,
    replySubmittingMap,
    replyLikeLoadingMap,
    nestedReplyDraftMap,
    nestedReplyComposerOpenMap,
    nestedReplySubmittingMap,
    onToggleMessageLike,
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
                            const replyState = replyStateMap[messageItem.id];
                            const hasReplies = messageItem.replyCount > 0;
                            const isReplyComposerOpen = Boolean(replyComposerOpenMap[messageItem.id]);
                            const replyDraft = replyDraftMap[messageItem.id] ?? "";
                            const replySubmitting = Boolean(replySubmittingMap[messageItem.id]);
                            const messageLikeLoading = Boolean(messageLikeLoadingMap[messageItem.id]);
                            const replyAuthorNameMap = new Map(
                                (replyState?.items ?? []).map((reply) => [reply.id, reply.authorName])
                            );

                            return (
                                <article key={messageItem.id} className="comment-thread__message-item">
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
                                            </div>
                                            <div className="comment-thread__message-actions">
                                                <button
                                                    type="button"
                                                    className={`comment-thread__message-action${messageItem.likedByMe ? " is-active" : ""}`}
                                                    onClick={() => onToggleMessageLike(messageItem.id)}
                                                    disabled={messageLikeLoading}
                                                    aria-label={messageItem.likedByMe ? text.unlikeLabel : text.likeLabel}
                                                >
                                                    {messageItem.likedByMe ? <HeartFilled /> : <HeartOutlined />}
                                                    <span>{messageItem.likeCount}</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    className={`comment-thread__message-action${isReplyComposerOpen ? " is-active" : ""}`}
                                                    onClick={() => onToggleReplyComposer(messageItem.id)}
                                                    aria-label={text.commentLabel}
                                                >
                                                    <CommentOutlined />
                                                    <span>{messageItem.replyCount}</span>
                                                </button>
                                            </div>
                                        </div>
                                        <p>{messageItem.content}</p>

                                        <div className={`comment-thread__composer-collapse${isReplyComposerOpen ? " is-open" : ""}`}>
                                            <div className="comment-thread__composer-collapse-inner">
                                                <div className="comment-thread__composer">
                                                    <Input.TextArea
                                                        value={replyDraft}
                                                        onChange={(event) => onUpdateReplyDraft(messageItem.id, event.target.value)}
                                                        placeholder={text.replyPlaceholder}
                                                        autoSize={{ minRows: 2, maxRows: 4 }}
                                                        maxLength={maxLength}
                                                    />
                                                    <div className="comment-thread__composer-actions">
                                                        <Button
                                                            type="primary"
                                                            size="small"
                                                            onClick={() => onSubmitReply(messageItem.id)}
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
                                                    onClick={() => onToggleReplies(messageItem.id)}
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
                                                                                    const replyToName = reply.parentId && reply.parentId !== messageItem.id
                                                                                        ? (reply.replyToName || (replyAuthorNameMap.get(reply.parentId) ?? ""))
                                                                                        : "";

                                                                                    return (
                                                                                        <ReplyItem
                                                                                            key={reply.id}
                                                                                            reply={reply}
                                                                                            replyToName={replyToName}
                                                                                            text={replyItemText}
                                                                                            likeLoading={Boolean(replyLikeLoadingMap[reply.id])}
                                                                                            composerOpen={Boolean(nestedReplyComposerOpenMap[reply.id])}
                                                                                            composerDraft={nestedReplyDraftMap[reply.id] ?? ""}
                                                                                            composerSubmitting={Boolean(nestedReplySubmittingMap[reply.id])}
                                                                                            maxLength={maxLength}
                                                                                            onToggleLike={() => onToggleReplyLike(messageItem.id, reply.id)}
                                                                                            onToggleComposer={() => onToggleNestedReplyComposer(reply.id)}
                                                                                            onComposerChange={(value) => onUpdateNestedReplyDraft(reply.id, value)}
                                                                                            onSubmitComposer={() => onSubmitNestedReply(messageItem.id, reply.id)}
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
                                                                                            onChangeReplyPage(messageItem.id, page, pageSize);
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
