import type { cardItemType } from "@/type";

const card2: cardItemType = {
    id: 2,
    component: "my-card",
    column: "left",
    order: 1,
    visible: true,
    props: {
        title: "Card 2",
        content: "Content of card 2",
        style: { height: 200 },
    },
};

export default card2;
