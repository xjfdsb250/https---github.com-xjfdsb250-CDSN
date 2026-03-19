import type { cardItemType } from "@/type";

const card1: cardItemType = {
    id: 1,
    component: "my-card",
    column: "center",
    order: 0,
    visible: true,
    props: {
        title: (
            <div style={{ display: "flex", alignItems: "center" }}>
                <img
                    src="https://joeschmoe.io/api/v1/random"
                    alt="avatar"
                    style={{ width: 30, height: 30, borderRadius: "50%", marginRight: 8 }}
                />
                <span>Card 1</span>
            </div>
        ),
        content: "Content of card 1",
        style: {
            height: "100%",
            minHeight: "50vh",
        },
        size: "default",
        extra: <a href="#">More</a>,
    },
};

export default card1;
