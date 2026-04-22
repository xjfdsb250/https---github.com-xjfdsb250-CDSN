import { GUEST_BOOK_TEXT } from "@/constants";
import CommentThread from "@/components/reply/CommentThread";
import useGuestBook from "@/hooks/useGuestBook";
import { LeftOutlined } from "@ant-design/icons";
import { Button, Input } from "antd";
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
        canManageMessages,
        canDeleteMessage,
        messages,
        messagePage,
        messagePageSize,
        messageTotal,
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
        updateDraft,
        updateReplyDraft,
        updateNestedReplyDraft,
        submitMessage,
        toggleMessageLike,
        toggleMessagePinned,
        deleteMessage,
        toggleReplyLike,
        toggleReplyComposer,
        toggleNestedReplyComposer,
        submitReply,
        submitNestedReply,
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
                <CommentThread
                    loading={loading || messagesLoading}
                    messages={messages}
                    messagePage={messagePage}
                    messagePageSize={messagePageSize}
                    messageTotal={messageTotal}
                    maxLength={maxLength}
                    text={GUEST_BOOK_TEXT}
                    canManageMessages={canManageMessages}
                    canDeleteMessage={canDeleteMessage}
                    replyStateMap={replyStateMap}
                    messageLikeLoadingMap={messageLikeLoadingMap}
                    messagePinLoadingMap={messagePinLoadingMap}
                    messageDeleteLoadingMap={messageDeleteLoadingMap}
                    replyDraftMap={replyDraftMap}
                    replyComposerOpenMap={replyComposerOpenMap}
                    replySubmittingMap={replySubmittingMap}
                    replyLikeLoadingMap={replyLikeLoadingMap}
                    nestedReplyDraftMap={nestedReplyDraftMap}
                    nestedReplyComposerOpenMap={nestedReplyComposerOpenMap}
                    nestedReplySubmittingMap={nestedReplySubmittingMap}
                    onToggleMessageLike={(messageId) => void toggleMessageLike(messageId)}
                    onToggleMessagePinned={(messageId) => void toggleMessagePinned(messageId)}
                    onDeleteMessage={(messageId) => void deleteMessage(messageId)}
                    onToggleReplyComposer={(messageId) => void toggleReplyComposer(messageId)}
                    onUpdateReplyDraft={updateReplyDraft}
                    onSubmitReply={(messageId) => void submitReply(messageId)}
                    onToggleReplies={(messageId) => void toggleReplies(messageId)}
                    onChangeMessagePage={(page, pageSize) => void changeMessagePage(page, pageSize)}
                    onChangeReplyPage={(messageId, page, pageSize) => void changeReplyPage(messageId, page, pageSize)}
                    onToggleReplyLike={(messageId, replyId) => void toggleReplyLike(messageId, replyId)}
                    onToggleNestedReplyComposer={toggleNestedReplyComposer}
                    onUpdateNestedReplyDraft={updateNestedReplyDraft}
                    onSubmitNestedReply={(messageId, parentReplyId) => void submitNestedReply(messageId, parentReplyId)}
                />
            </article>
        </section>
    );
}

export default GuestBook;
