import type { GuestBookReplyItem } from "@/type";
import { CommentOutlined, HeartFilled, HeartOutlined } from "@ant-design/icons";
import { Avatar, Button, Input } from "antd";
import "./ReplyItem.scss";

type ReplyItemText = {
    replyToLabel: string;
    commentLabel: string;
    likeLabel: string;
    unlikeLabel: string;
    replyPlaceholder: string;
    replyButton: string;
    replyingButton: string;
};

type ReplyItemProps = {
    reply: GuestBookReplyItem;
    replyToName?: string;
    text: ReplyItemText;
    likeLoading: boolean;
    composerOpen: boolean;
    composerDraft: string;
    composerSubmitting: boolean;
    maxLength: number;
    onToggleLike: () => void;
    onToggleComposer: () => void;
    onComposerChange: (value: string) => void;
    onSubmitComposer: () => void;
};

function ReplyItem({
    reply,
    replyToName = "",
    text,
    likeLoading,
    composerOpen,
    composerDraft,
    composerSubmitting,
    maxLength,
    onToggleLike,
    onToggleComposer,
    onComposerChange,
    onSubmitComposer,
}: ReplyItemProps) {
    return (
        <article className="reply-item">
            <Avatar src={reply.authorAvatar || undefined} size={36}>
                {!reply.authorAvatar ? reply.authorName.slice(0, 1).toUpperCase() : null}
            </Avatar>
            <div className="reply-item__content">
                <div className="reply-item__meta">
                    <div className="reply-item__meta-main">
                        <strong>{reply.authorName}</strong>
                        {replyToName ? (
                            <>
                                <span>{text.replyToLabel}</span>
                                <strong>{replyToName}</strong>
                            </>
                        ) : null}
                        <span>{reply.createdAt}</span>
                    </div>
                    <div className="reply-item__actions">
                        <button
                            type="button"
                            className={`reply-item__action reply-item__action--small${reply.likedByMe ? " is-active" : ""}`}
                            onClick={onToggleLike}
                            disabled={likeLoading}
                            aria-label={reply.likedByMe ? text.unlikeLabel : text.likeLabel}
                        >
                            {reply.likedByMe ? <HeartFilled /> : <HeartOutlined />}
                            <span>{reply.likeCount}</span>
                        </button>
                        <button
                            type="button"
                            className={`reply-item__action reply-item__action--small${composerOpen ? " is-active" : ""}`}
                            onClick={onToggleComposer}
                            aria-label={text.commentLabel}
                        >
                            <CommentOutlined />
                            <span>{text.commentLabel}</span>
                        </button>
                    </div>
                </div>
                <p>{reply.content}</p>

                <div className={`reply-item__composer-collapse${composerOpen ? " is-open" : ""}`}>
                    <div className="reply-item__composer-collapse-inner">
                        <div className="reply-item__composer">
                            <Input.TextArea
                                value={composerDraft}
                                onChange={(event) => onComposerChange(event.target.value)}
                                placeholder={text.replyPlaceholder}
                                autoSize={{ minRows: 2, maxRows: 4 }}
                                maxLength={maxLength}
                            />
                            <div className="reply-item__composer-actions">
                                <Button
                                    type="primary"
                                    size="small"
                                    onClick={onSubmitComposer}
                                    loading={composerSubmitting}
                                    disabled={!composerDraft.trim()}
                                >
                                    {composerSubmitting ? text.replyingButton : text.replyButton}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </article>
    );
}

export default ReplyItem;
