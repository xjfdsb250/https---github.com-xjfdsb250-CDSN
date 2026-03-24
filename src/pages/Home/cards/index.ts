import type { cardItemType, HomeCardColumn } from "@/type";
import MyWorkSpace from "./MyWorkSpace";
import card1 from "./card1";
import card2 from "./card2";
import card3 from "./card3";
import card4 from "./card4";

export const initialHomeCardItems: cardItemType[] = [MyWorkSpace, card1, card2, card3, card4];
export const homeColumns: HomeCardColumn[] = ["left", "center", "right"];
