import type { cardItemType } from "@/type";
import { ArticleSearchContent, ArticleSearchTitle } from "./ArticleSearchCardComponents";
import { defineHomeCard } from "./registry";

const articleSearchCard: cardItemType = defineHomeCard("article-search", {
    title: <ArticleSearchTitle />,
    content: <ArticleSearchContent />,
    style: {},
});

export default articleSearchCard;
