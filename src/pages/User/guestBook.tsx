import { GUEST_BOOK_TEXT } from "@/constants";
import useGuestBook from "@/hooks/useGuestBook";
import { CommentOutlined, DownOutlined, HeartFilled, HeartOutlined, LeftOutlined, MessageOutlined, UpOutlined } from "@ant-design/icons";
import { Avatar, Button, Empty, Input, Pagination, Spin } from "antd";
import "./guestBook.scss";

const { TextArea } = Input;

function GuestBook() {
    const {
        boardTitle,
        subtitle,
        loading,
        draft,
        maxLength,
        submitting,
        canSubmit,
        messagesLoading,
        messages,
        messagePage,
        messagePageSize,
        messageTotal,
        replyStateMap,
        messageLikeLoadingMap,
        replyDraftMap,
        replyComposerOpenMap,
        replySubmittingMap,
        updateDraft,
        updateReplyDraft,
        submitMessage,
        toggleMessageLike,
        toggleReplyComposer,
        submitReply,
        toggleReplies,
        changeMessagePage,
        changeReplyPage,
        goBack,
    } = useGuestBook();

    return (
        <section className="guest-book-page">
            <article className="guest-book-hero-card">
                <div className="guest-book-hero-cover" />
                <div className="guest-book-hero-body">
                    <button type="button" className="guest-book-back-button" onClick={goBack}>
                        <LeftOutlined />
                        <span>{GUEST_BOOK_TEXT.backHome}</span>
                    </button>
                    <h1>{boardTitle}</h1>
                    <p>{subtitle}</p>
                </div>
            </article>

            <article className="guest-book-card guest-book-editor-card">
                <div className="guest-book-card-header">
                    <h2>{GUEST_BOOK_TEXT.editorTitle}</h2>
                </div>
                <div className="guest-book-editor-body">
                    <TextArea
                        value={draft}
                        onChange={(event) => updateDraft(event.target.value)}
                        placeholder={GUEST_BOOK_TEXT.editorPlaceholder}
                        autoSize={{ minRows: 4, maxRows: 7 }}
                        maxLength={maxLength}
                        showCount
                    />
                    <div className="guest-book-editor-actions">
                        <Button type="primary" onClick={submitMessage} disabled={!canSubmit} loading={submitting}>
                            {submitting ? GUEST_BOOK_TEXT.submittingButton : GUEST_BOOK_TEXT.submitButton}
                        </Button>
                    </div>
                </div>
            </article>

            <article className="guest-book-card guest-book-list-card">
                <div className="guest-book-card-header guest-book-list-header">
                    <h2>{GUEST_BOOK_TEXT.messageListTitle}</h2>
                    <span>{GUEST_BOOK_TEXT.totalLabel(messageTotal)}</span>
                </div>
                <Spin spinning={loading || messagesLoading}>
                    {messages.length ? (
                        <>
                            <div className="guest-book-message-list">
                                {messages.map((item) => {
                                    const replyState = replyStateMap[item.id];
                                    const hasReplies = item.replyCount > 0;
                                    const isReplyComposerOpen = Boolean(replyComposerOpenMap[item.id]);
                                    const replyDraft = replyDraftMap[item.id] ?? "";
                                    const replySubmitting = Boolean(replySubmittingMap[item.id]);
                                    const messageLikeLoading = Boolean(messageLikeLoadingMap[item.id]);

                                    return (
                                        <article key={item.id} className="guest-book-message-item">
                                            <div className="guest-book-message-avatar">
                                                {item.authorAvatar ? (
                                                    <Avatar src={item.authorAvatar} alt={item.authorName} size={48} />
                                                ) : (
                                                    <Avatar size={48}>{item.authorName.slice(0, 1).toUpperCase()}</Avatar>
                                                )}
                                            </div>
                                            <div className="guest-book-message-content">
                                                <div className="guest-book-message-meta">
                                                    <div className="guest-book-message-meta-main">
                                                        <strong>{item.authorName}</strong>
                                                        <span>{item.createdAt}</span>
                                                    </div>
                                                    <div className="guest-book-message-actions">
                                                        <button
                                                            type="button"
                                                            className={`guest-book-message-action${item.likedByMe ? " is-active" : ""}`}
                                                            onClick={() => void toggleMessageLike(item.id)}
                                                            disabled={messageLikeLoading}
                                                            aria-label={item.likedByMe ? GUEST_BOOK_TEXT.unlikeLabel : GUEST_BOOK_TEXT.likeLabel}
                                                        >
                                                            {item.likedByMe ? <HeartFilled /> : <HeartOutlined />}
                                                            <span>{item.likeCount}</span>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className={`guest-book-message-action${isReplyComposerOpen ? " is-active" : ""}`}
                                                            onClick={() => void toggleReplyComposer(item.id)}
                                                            aria-label={GUEST_BOOK_TEXT.commentLabel}
                                                        >
                                                            <CommentOutlined />
                                                            <span>{item.replyCount}</span>
                                                        </button>
                                                    </div>
                                                </div>
                                                <p>{item.content}</p>

                                                {isReplyComposerOpen ? (
                                                    <div className="guest-book-reply-composer">
                                                        <Input.TextArea
                                                            value={replyDraft}
                                                            onChange={(event) => updateReplyDraft(item.id, event.target.value)}
                                                            placeholder={GUEST_BOOK_TEXT.replyPlaceholder}
                                                            autoSize={{ minRows: 2, maxRows: 4 }}
                                                            maxLength={maxLength}
                                                        />
                                                        <div className="guest-book-reply-composer-actions">
                                                            <Button
                                                                type="primary"
                                                                size="small"
                                                                onClick={() => void submitReply(item.id)}
                                                                loading={replySubmitting}
                                                                disabled={!replyDraft.trim()}
                                                            >
                                                                {replySubmitting ? GUEST_BOOK_TEXT.replyingButton : GUEST_BOOK_TEXT.replyButton}
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ) : null}

                                                {hasReplies ? (
                                                    <div className="guest-book-reply-panel">
                                                        <button
                                                            type="button"
                                                            className="guest-book-reply-toggle"
                                                            onClick={() => void toggleReplies(item.id)}
                                                        >
                                                            <MessageOutlined />
                                                            <span>{GUEST_BOOK_TEXT.replyCountLabel(item.replyCount)}</span>
                                                            <span>{replyState?.expanded ? GUEST_BOOK_TEXT.hideReplies : GUEST_BOOK_TEXT.showReplies}</span>
                                                            {replyState?.expanded ? <UpOutlined /> : <DownOutlined />}
                                                        </button>

                                                        {replyState?.expanded ? (
                                                            <div className="guest-book-reply-list-wrap">
                                                                <Spin spinning={replyState.loading}>
                                                                    {replyState.items.length ? (
                                                                        <>
                                                                            <div className="guest-book-reply-list">
                                                                                {replyState.items.map((reply) => (
                                                                                    <article key={reply.id} className="guest-book-reply-item">
                                                                                        <Avatar src={reply.authorAvatar || undefined} size={36}>
                                                                                            {!reply.authorAvatar ? reply.authorName.slice(0, 1).toUpperCase() : null}
                                                                                        </Avatar>
                                                                                        <div className="guest-book-reply-content">
                                                                                            <div className="guest-book-reply-meta">
                                                                                                <strong>{reply.authorName}</strong>
                                                                                                <span>{reply.createdAt}</span>
                                                                                            </div>
                                                                                            <p>{reply.content}</p>
                                                                                        </div>
                                                                                    </article>
                                                                                ))}
                                                                            </div>
                                                                            {replyState.total > replyState.size ? (
                                                                                <div className="guest-book-reply-pagination">
                                                                                    <Pagination
                                                                                        current={replyState.page}
                                                                                        pageSize={replyState.size}
                                                                                        total={replyState.total}
                                                                                        size="small"
                                                                                        showSizeChanger={false}
                                                                                        onChange={(page, pageSize) => {
                                                                                            void changeReplyPage(item.id, page, pageSize);
                                                                                        }}
                                                                                    />
                                                                                </div>
                                                                            ) : null}
                                                                        </>
                                                                    ) : (
                                                                        <div className="guest-book-reply-empty">
                                                                            <Empty description={GUEST_BOOK_TEXT.replyEmptyDescription} image={Empty.PRESENTED_IMAGE_SIMPLE} />
                                                                        </div>
                                                                    )}
                                                                </Spin>
                                                            </div>
                                                        ) : null}
                                                    </div>
                                                ) : null}
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                            {messageTotal > messagePageSize ? (
                                <div className="guest-book-pagination">
                                    <Pagination
                                        current={messagePage}
                                        pageSize={messagePageSize}
                                        total={messageTotal}
                                        showSizeChanger={false}
                                        onChange={(page, pageSize) => {
                                            void changeMessagePage(page, pageSize);
                                        }}
                                    />
                                </div>
                            ) : null}
                        </>
                    ) : (
                        <div className="guest-book-empty">
                            <Empty description={GUEST_BOOK_TEXT.emptyDescription} />
                        </div>
                    )}
                </Spin>
            </article>
        </section>
    );
}

export default GuestBook;
