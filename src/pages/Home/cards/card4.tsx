import { HOME_TEXT } from "@/constants";
import type { cardItemType } from "@/type";
import { defineHomeCard } from "./registry";

const card4: cardItemType = defineHomeCard("card4", {
    title: HOME_TEXT.card4Title,
    content: HOME_TEXT.card4Content,
    style: {},
});

export default card4;
