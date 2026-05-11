import { Button, Empty, Pagination, Spin, Tag } from "antd";
import { USER_SPACE_TEXT } from "@/constants";
import type { UserSpaceArticleListProps, UserSpaceArticleMode } from "@/type";
import "./UserSpaceArticleList.scss";

const ARTICLE_MODE_OPTIONS: Array<{ label: string; value: UserSpaceArticleMode }> = [
    { label: USER_SPACE_TEXT.publishedArticlesButton, value: "published" },
    { label: USER_SPACE_TEXT.myDraftBoxButton, value: "draft" },
];

export default function UserSpaceArticleList({
    isSelfSpace,
    mode,
    articles,
    loading,
    page,
    pageSize,
    total,
    emptyDescription,
    onModeChange,
    onPageChange,
    onArticleClick,
}: UserSpaceArticleListProps) {
    const title = mode === "draft" ? USER_SPACE_TEXT.draftBoxTitle : USER_SPACE_TEXT.articleListTitle;

    return (
        <div className="user-space-articles">
            <div className="user-space-articles__header">
                <h3>{title}</h3>
                {isSelfSpace ? (
                    <div className="user-space-articles__mode-actions">
                        {ARTICLE_MODE_OPTIONS.map((item) => (
                            <Button
                                key={item.value}
                                type={mode === item.value ? "primary" : "default"}
                                onClick={() => onModeChange(item.value)}
                            >
                                {item.label}
                            </Button>
                        ))}
                    </div>
                ) : null}
            </div>

            <Spin spinning={loading}>
                {articles.length ? (
                    <div className="user-space-articles__list">
                        {articles.map((article) => (
                            <article
                                key={article.articleId}
                                className={[
                                    "user-space-articles__item",
                                    article.coverUrl ? "" : "user-space-articles__item--no-cover",
                                ].filter(Boolean).join(" ")}
                                role="button"
                                tabIndex={0}
                                onClick={() => onArticleClick(article.articleId)}
                                onKeyDown={(event) => {
                                    if (event.key === "Enter" || event.key === " ") {
                                        event.preventDefault();
                                        onArticleClick(article.articleId);
                                    }
                                }}
                            >
                                {article.coverUrl ? (
                                    <div className="user-space-articles__cover">
                                        <img src={article.coverUrl} alt={article.title} />
                                    </div>
                                ) : null}

                                <div className="user-space-articles__main">
                                    <div className="user-space-articles__meta">
                                        <Tag color={mode === "draft" ? "orange" : "blue"}>{article.statusLabel}</Tag>
                                        <Tag>{article.typeLabel}</Tag>
                                        <Tag color={article.visibilityTagColor}>{article.visibilityLabel}</Tag>
                                        <span>{USER_SPACE_TEXT.publishedAtLabel} {article.publishedAt}</span>
                                    </div>

                                    <h4>{article.title}</h4>
                                    <p>{article.summary}</p>

                                    <div className="user-space-articles__tags">
                                        {article.tags.map((tag) => (
                                            <Tag key={tag}>#{tag}</Tag>
                                        ))}
                                    </div>

                                    <div className="user-space-articles__metrics">
                                        {article.metricItems.map((item) => (
                                            <span key={item.label}>{item.label} {item.value}</span>
                                        ))}
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <Empty className="user-space-articles__empty" description={emptyDescription} />
                )}
            </Spin>

            {total > pageSize ? (
                <Pagination
                    className="user-space-articles__pagination"
                    current={page}
                    pageSize={pageSize}
                    total={total}
                    onChange={onPageChange}
                />
            ) : null}
        </div>
    );
}
