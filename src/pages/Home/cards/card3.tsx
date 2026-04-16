import { HOME_TEXT } from "@/constants";
import type { cardItemType } from "@/type";

const card3: cardItemType = {
    id: 3,
    component: "my-card",
    column: "right",
    order: 0,
    visible: true,
    props: {
        title: HOME_TEXT.card3Title,
        content: HOME_TEXT.card3Content,
        style: {},
    },
};

export default card3;
