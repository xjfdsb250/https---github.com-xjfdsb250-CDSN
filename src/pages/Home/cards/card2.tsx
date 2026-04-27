import { HOME_TEXT } from "@/constants";
import type { cardItemType } from "@/type";
import { defineHomeCard } from "./registry";

const card2: cardItemType = defineHomeCard("card2", {
    title: HOME_TEXT.card2Title,
    content: HOME_TEXT.card2Content,
    style: {},
});

export default card2;
