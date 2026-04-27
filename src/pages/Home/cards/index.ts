import type { cardItemType, HomeCardColumn } from "@/type";
import MyWorkSpace from "./MyWorkSpace";
import HomeCarousel from "./HomeCarousel";
import card2 from "./card2";
import FriendsSpace from "./FriendsSpace";
import card4 from "./card4";

export const initialHomeCardItems: cardItemType[] = [MyWorkSpace, HomeCarousel, card2, FriendsSpace, card4];
export const homeColumns: HomeCardColumn[] = ["left", "center", "right"];
