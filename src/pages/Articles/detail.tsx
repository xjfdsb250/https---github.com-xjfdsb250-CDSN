import AgentChat from "@/components/AgentChat";
import CommentThread from "@/components/reply/CommentThread";
import { ARTICLE_DETAIL_TEXT, ARTICLE_TEXT } from "@/constants";
import useArticleDetail from "@/hooks/useArticleDetail";
import { EditOutlined, HeartFilled, HeartOutlined, LeftOutlined, StarFilled, StarOutlined } from "@ant-design/icons";
import { Avatar, Button, Empty, Input, Spin, Tag } from "antd";
import { useParams } from "react-router-dom";
import "./detail.scss";

const { TextArea } = Input;

export default function ArticleDetail() {
    const { articleId } = useParams();
    const routeArticleId = Number(articleId);
    const agentArticleId = Number.isFinite(routeArticleId) ? routeArticleId : undefined;
    const {
        articleDetail,
        canUpdateArticle,
        isDetailLoading,
        articleActionLoading,
        commentDraft,
        commentSubmitting,
        commentsLoading,
        canSubmitComment,
        commentPageState,
        replyStateMap,
        commentLikeLoadingMap,
        replyDraftMap,
        replyComposerOpenMap,
        replySubmittingMap,
        replyLikeLoadingMap,
        nestedReplyDraftMap,
        nestedReplyComposerOpenMap,
        nestedReplySubmittingMap,
        commentThreadText,
        updateCommentDraft,
        updateReplyDraft,
        updateNestedReplyDraft,
        submitComment,
        toggleArticleLike,
        toggleArticleFavorite,
        toggleCommentLike,
        toggleReplyLike,
        toggleReplyComposer,
        toggleNestedReplyComposer,
        submitReply,
        submitNestedReply,
        toggleReplies,
        changeCommentPage,
        changeReplyPage,
        goBack,
        goUpdateArticle,
    } = useArticleDetail();

    return (
        <section className="article-detail-page">
            <button type="button" className="article-detail-page__back" onClick={goBack}>
                <LeftOutlined />
                <span>{ARTICLE_DETAIL_TEXT.backButton}</span>
            </button>

            <Spin spinning={isDetailLoading}>
                {articleDetail ? (
                    <>
                        <article className="article-detail-page__article">
                            {articleDetail.coverUrl ? (
                                <div className="article-detail-page__cover">
                                    <img src={articleDetail.coverUrl} alt={articleDetail.title} />
                                </div>
                            ) : null}

                            <div className="article-detail-page__body">
                                <div className="article-detail-page__author">
                                    <div className="article-detail-page__author-main">
                                        <Avatar src={articleDetail.authorAvatar || undefined} size={64}>
                                            {!articleDetail.authorAvatar ? articleDetail.authorName.slice(0, 1).toUpperCase() : null}
                                        </Avatar>
                                        <div className="article-detail-page__author-info">
                                            <strong>{articleDetail.authorName}</strong>
                                            <span>{ARTICLE_DETAIL_TEXT.publishedAtLabel} {articleDetail.publishedAt}</span>
                                        </div>
                                    </div>
                                    {canUpdateArticle ? (
                                        <Button icon={<EditOutlined />} onClick={goUpdateArticle}>
                                            {ARTICLE_DETAIL_TEXT.updateButton}
                                        </Button>
                                    ) : null}
                                </div>

                                <div className="article-detail-page__tags">
                                    <Tag color="blue">{articleDetail.statusLabel}</Tag>
                                    <Tag>{articleDetail.typeLabel}</Tag>
                                    <Tag>{articleDetail.visibilityLabel}</Tag>
                                    <Tag>{articleDetail.categoryName}</Tag>
                                </div>
                                {articleDetail.tags.length ? (
                                    <div className="article-detail-page__tag-list">
                                        {articleDetail.tags.map((tag) => (
                                            <Tag key={tag}>#{tag}</Tag>
                                        ))}
                                    </div>
                                ) : null}
                                {/* <h1>{articleDetail.title}</h1>
                                <p className="article-detail-page__summary">{articleDetail.summary}</p> */}
                                {articleDetail.contentHtml ? (
                                    <div
                                        className="article-detail-page__content"
                                        dangerouslySetInnerHTML={{ __html: articleDetail.contentHtml }}
                                    />
                                ) : (
                                    <Empty description={ARTICLE_DETAIL_TEXT.emptyContent} />
                                )}

                                <div className="article-detail-page__bottom_actions">
                                    <div className="article-detail-page__metrics">
                                        <span>{ARTICLE_DETAIL_TEXT.viewCountLabel} {articleDetail.viewCount}</span>
                                        <span>{ARTICLE_DETAIL_TEXT.commentCountLabel} {articleDetail.commentCount}</span>
                                        <span>{ARTICLE_DETAIL_TEXT.wordCountLabel} {articleDetail.wordCount}</span>
                                    </div>

                                    <div className="article-detail-page__actions">
                                        <Button
                                            className={"article-detail-page__like-button" + (articleDetail.likedByMe ? " liked" : "")}
                                            icon={articleDetail.likedByMe ? <HeartFilled /> : <HeartOutlined />}
                                            onClick={() => void toggleArticleLike()}
                                            loading={articleActionLoading}
                                        >
                                            {articleDetail.likeCount}
                                        </Button>
                                        <Button
                                            className={"article-detail-page__favorite-button" + (articleDetail.favoritedByMe ? " favorited" : "")}
                                            icon={articleDetail.favoritedByMe ? <StarFilled /> : <StarOutlined />}
                                            onClick={() => void toggleArticleFavorite()}
                                            loading={articleActionLoading}
                                        >
                                            {articleDetail.favoriteCount}
                                        </Button>
                                    </div>

                                </div>

                            </div>
                        </article>

                        <article className="article-detail-page__comment-card">
                            <div className="article-detail-page__comment-header">
                                <h2>{ARTICLE_DETAIL_TEXT.commentEditorTitle}</h2>
                            </div>
                            {articleDetail.allowComment ? (
                                <div className="article-detail-page__comment-editor">
                                    <TextArea
                                        value={commentDraft}
                                        onChange={(event) => updateCommentDraft(event.target.value)}
                                        placeholder={ARTICLE_DETAIL_TEXT.commentPlaceholder}
                                        autoSize={{ minRows: 3, maxRows: 6 }}
                                        maxLength={ARTICLE_TEXT.commentMaxLength}
                                        showCount
                                    />
                                    <div className="article-detail-page__comment-actions">
                                        <Button
                                            type="primary"
                                            onClick={() => void submitComment()}
                                            disabled={!canSubmitComment}
                                            loading={commentSubmitting}
                                        >
                                            {commentSubmitting ? ARTICLE_DETAIL_TEXT.commentSubmittingButton : ARTICLE_DETAIL_TEXT.commentSubmitButton}
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <Empty description={ARTICLE_DETAIL_TEXT.commentClosed} />
                            )}
                        </article>

                        <article className="article-detail-page__comment-card">
                            <div className="article-detail-page__comment-header">
                                <h2>{ARTICLE_DETAIL_TEXT.commentListTitle}</h2>
                                <span>{ARTICLE_DETAIL_TEXT.commentTotalLabel(commentPageState.total)}</span>
                            </div>
                            <CommentThread
                                loading={commentsLoading}
                                messages={commentPageState.items}
                                messagePage={commentPageState.page}
                                messagePageSize={commentPageState.size}
                                messageTotal={commentPageState.total}
                                maxLength={ARTICLE_TEXT.commentMaxLength}
                                text={commentThreadText}
                                canManageMessages={false}
                                canDeleteMessage={() => false}
                                replyStateMap={replyStateMap}
                                messageLikeLoadingMap={commentLikeLoadingMap}
                                messagePinLoadingMap={{}}
                                messageDeleteLoadingMap={{}}
                                replyDraftMap={replyDraftMap}
                                replyComposerOpenMap={replyComposerOpenMap}
                                replySubmittingMap={replySubmittingMap}
                                replyLikeLoadingMap={replyLikeLoadingMap}
                                nestedReplyDraftMap={nestedReplyDraftMap}
                                nestedReplyComposerOpenMap={nestedReplyComposerOpenMap}
                                nestedReplySubmittingMap={nestedReplySubmittingMap}
                                onToggleMessageLike={(commentId) => void toggleCommentLike(commentId)}
                                onToggleMessagePinned={() => undefined}
                                onDeleteMessage={() => undefined}
                                onToggleReplyComposer={(commentId) => void toggleReplyComposer(commentId)}
                                onUpdateReplyDraft={updateReplyDraft}
                                onSubmitReply={(commentId) => void submitReply(commentId)}
                                onToggleReplies={(commentId) => void toggleReplies(commentId)}
                                onChangeMessagePage={(page, pageSize) => void changeCommentPage(page, pageSize)}
                                onChangeReplyPage={(commentId, page, pageSize) => void changeReplyPage(commentId, page, pageSize)}
                                onToggleReplyLike={(commentId, replyId) => void toggleReplyLike(commentId, replyId)}
                                onToggleNestedReplyComposer={toggleNestedReplyComposer}
                                onUpdateNestedReplyDraft={updateNestedReplyDraft}
                                onSubmitNestedReply={(commentId, parentReplyId) => void submitNestedReply(commentId, parentReplyId)}
                            />
                        </article>
                    </>
                ) : (
                    <div className="article-detail-page__empty">
                        <Empty description={ARTICLE_DETAIL_TEXT.articleLoadFailed} />
                    </div>
                )}
            </Spin>
            <AgentChat articleId={agentArticleId} />
        </section>
    );
}
