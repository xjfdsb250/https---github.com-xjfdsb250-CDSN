import type { cardItemType } from "@/type";

const card0: cardItemType = {
    id: 0,
    component: "my-card",
    column: "left",
    order: 0,
    visible: true,
    props: {
        title: null,
        content: "Content of card 0",
        style: {
            height: 200,
        },
        meta: {
            title: "Meta Title",
            description: "Meta Description",
            avatar: (
                <img
                    src="https://joeschmoe.io/api/v1/random"
                    alt="avatar"
                    style={{ width: 40, height: 40, borderRadius: "50%" }}
                />
            ),
            style: { marginBottom: 5 },
        },
    },
};

export default card0;
