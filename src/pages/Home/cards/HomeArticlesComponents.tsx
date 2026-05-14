import { HOME_TEXT } from "@/constants";
import useHomeArticles from "@/hooks/useHomeArticles";
import { BookTwoTone, EyeOutlined } from "@ant-design/icons";
import { Empty, Pagination, Skeleton, Tag } from "antd";

export function HomeArticlesTitle() {
    return (
        <div className="home-articles-title">
            <BookTwoTone />
            <span>{HOME_TEXT.homeArticlesTitle}</span>
        </div>
    );
}

function HomeArticlesSkeleton() {
    return (
        <div className="home-articles__list">
            {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="home-articles__item home-articles__item--loading">
                    <Skeleton.Image active className="home-articles__cover-skeleton" />
                    <div className="home-articles__main">
                        <Skeleton active title={{ width: "48%" }} paragraph={{ rows: 2, width: ["92%", "66%"] }} />
                    </div>
                </div>
            ))}
        </div>
    );
}

export function HomeArticlesContent() {
    const {
        text,
        articles,
        isLoading,
        page,
        pageSize,
        total,
        description,
        emptyDescription,
        handleArticleClick,
        handlePageChange,
    } = useHomeArticles();

    return (
        <div className="home-articles-content">
            <div className="home-articles__toolbar">
                <span>{description}</span>
            </div>

            {isLoading ? <HomeArticlesSkeleton /> : null}

            {!isLoading && articles.length === 0 ? (
                <Empty className="home-articles__empty" description={emptyDescription} />
            ) : null}

            {!isLoading && articles.length ? (
                <>
                    <div className="home-articles__list">
                        {articles.map((article) => (
                            <article
                                key={article.articleId}
                                className="home-articles__item"
                                role="button"
                                tabIndex={0}
                                onClick={() => handleArticleClick(article.articleId)}
                                onKeyDown={(event) => {
                                    if (event.key === "Enter" || event.key === " ") {
                                        event.preventDefault();
                                        handleArticleClick(article.articleId);
                                    }
                                }}
                            >
                                {article.coverUrl ? (
                                    <div className="home-articles__cover">
                                        <img src={article.coverUrl} alt={article.title} />
                                    </div>
                                ) : (
                                    <div className="home-articles__cover home-articles__cover--empty">
                                        <EyeOutlined />
                                    </div>
                                )}

                                <div className="home-articles__main">
                                    <div className="home-articles__meta">
                                        <Tag color="blue">{article.typeLabel}</Tag>
                                        <span>{article.authorName}</span>
                                        <span>{text.homeArticlesPublishedAtLabel} {article.publishedAt}</span>
                                    </div>

                                    <h3>{article.title}</h3>
                                    <p>{article.summary}</p>

                                    <div className="home-articles__footer">
                                        <div className="home-articles__tags">
                                            {article.tags.map((tag) => (
                                                <Tag key={tag}>#{tag}</Tag>
                                            ))}
                                        </div>
                                        <div className="home-articles__metrics">
                                            {article.metricItems.map((item) => (
                                                <span key={item.label}>{item.label} {item.value}</span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>

                    {total > pageSize ? (
                        <div className="home-articles__pagination">
                            <Pagination
                                current={page}
                                pageSize={pageSize}
                                total={total}
                                size="small"
                                showSizeChanger={false}
                                showLessItems
                                onChange={handlePageChange}
                            />
                        </div>
                    ) : null}
                </>
            ) : null}
        </div>
    );
}

export default HomeArticlesContent;
