import { HOME_TEXT } from "@/constants";
import type { cardItemType } from "@/type";

const card2: cardItemType = {
    id: 2,
    component: "my-card",
    column: "left",
    order: 1,
    visible: true,
    props: {
        title: HOME_TEXT.card2Title,
        content: HOME_TEXT.card2Content,
        style: {},
    },
};

export default card2;
