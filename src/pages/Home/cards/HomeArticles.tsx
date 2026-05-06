import { defineHomeCard } from "./registry";
import type { cardItemType } from "@/type";
import "./HomeArticles.scss"
import { HomeArticlesContent } from "./HomeArticlesComponents";

const homeArticles: cardItemType = defineHomeCard("home-articles", {
    classname: "home-articles-card-wrapper",
    content: <HomeArticlesContent />,
    extra: null,
});

export default homeArticles;