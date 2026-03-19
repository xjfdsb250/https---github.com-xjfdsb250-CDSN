import type { cardItemType } from "@/type";

const card4: cardItemType = {
    id: 4,
    component: "my-card",
    column: "right",
    order: 1,
    visible: true,
    props: {
        title: "Card 4",
        content: "Content of card 4",
        style: { height: 200 },
    },
};

export default card4;
