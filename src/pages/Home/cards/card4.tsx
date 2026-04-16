import { HOME_TEXT } from "@/constants";
import type { cardItemType } from "@/type";

const card4: cardItemType = {
    id: 4,
    component: "my-card",
    column: "right",
    order: 1,
    visible: true,
    props: {
        title: HOME_TEXT.card4Title,
        content: HOME_TEXT.card4Content,
        style: {},
    },
};

export default card4;
