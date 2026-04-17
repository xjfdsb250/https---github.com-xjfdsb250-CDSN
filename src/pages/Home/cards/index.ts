import type { cardItemType, HomeCardColumn } from "@/type";
import MyWorkSpace from "./MyWorkSpace";
import card1 from "./card1";
import card2 from "./card2";
import FriendsSpace from "./FriendsSpace";
import card4 from "./card4";

export const initialHomeCardItems: cardItemType[] = [MyWorkSpace, card1, card2, FriendsSpace, card4];
export const homeColumns: HomeCardColumn[] = ["left", "center", "right"];
