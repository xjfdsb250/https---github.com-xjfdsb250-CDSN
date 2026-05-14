import MyCard from "@/components/MyCard";
import type { HomeCardComponentType, HomeCardKey, HomeCardLayoutConfig, MyCardProps, cardItemType } from "@/type";
import type { ComponentType } from "react";

export const homeCardRegistry: Record<HomeCardComponentType, ComponentType<MyCardProps>> = {
    "my-card": MyCard,
};

const HOME_CARD_LAYOUTS: Record<HomeCardKey, HomeCardLayoutConfig> = {
    "workspace": {
        id: 0,
        column: "left",
        order: 0,
    },
    "home-carousel": {
        id: 1,
        column: "center",
        order: 0,
    },
    "article-search": {
        id: 2,
        column: "left",
        order: 1,
    },
    "friends-space": {
        id: 3,
        column: "right",
        order: 0,
    },
    "card4": {
        id: 4,
        column: "right",
        order: 1,
    },
    "home-articles": {
        id: 5,
        column: "center",
        order: 1,
    }
};

export const defineHomeCard = (key: HomeCardKey, props: MyCardProps): cardItemType => {
    const layout = HOME_CARD_LAYOUTS[key];

    return {
        component: "my-card",
        visible: true,
        ...layout,
        props,
    };
};
