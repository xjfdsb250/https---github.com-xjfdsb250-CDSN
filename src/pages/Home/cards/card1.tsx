import { COMMON_TEXT, HOME_TEXT } from "@/constants";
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
                    alt={COMMON_TEXT.avatarAlt}
                    style={{ width: 30, height: 30, borderRadius: "50%", marginRight: 8 }}
                />
                <span>{HOME_TEXT.card1Title}</span>
            </div>
        ),
        content: HOME_TEXT.card1Content,
        style: {
            height: "100%",
            minHeight: "50vh",
        },
        size: "default",
        extra: <></>,
    },
};

export default card1;
