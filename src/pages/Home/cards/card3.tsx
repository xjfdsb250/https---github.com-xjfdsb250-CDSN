import type { cardItemType } from "@/type";

const card3: cardItemType = {
    id: 3,
    component: "my-card",
    column: "right",
    order: 0,
    visible: true,
    props: {
        title: "Card 3",
        content: "Content of card 3",
        style: { height: 200 },
    },
};

export default card3;
