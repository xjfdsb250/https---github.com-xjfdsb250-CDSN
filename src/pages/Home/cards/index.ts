import type { cardItemType, HomeCardColumn } from "@/type";
import MyWorkSpace from "./MyWorkSpace";
import HomeCarousel from "./HomeCarousel";
import articleSearchCard from "./ArticleSearchCard";
import FriendsSpace from "./FriendsSpace";
import card4 from "./card4";
import homeArticles from "./HomeArticles";

export const initialHomeCardItems: cardItemType[] = [MyWorkSpace, HomeCarousel, articleSearchCard, FriendsSpace, card4, homeArticles];
export const homeColumns: HomeCardColumn[] = ["left", "center", "right"];
