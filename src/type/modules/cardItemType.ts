import type { CardSize } from "antd/es/card/Card";
import type { ReactNode, CSSProperties } from "react";

export type HomeCardColumn = "left" | "center" | "right";
export type HomeCardComponentType = "my-card";
export type HomeCardKey = "workspace" | "home-carousel" | "article-search" | "friends-space" | "card4" | "home-articles";

export type cardItemType = {
    id: number;
    component: HomeCardComponentType;
    column: HomeCardColumn;
    order: number;
    visible: boolean;
    props: MyCardProps;
};

export type HomeCardLayoutConfig = Pick<cardItemType, "id" | "column" | "order">
    & Partial<Pick<cardItemType, "component" | "visible">>;

export type MyCardProps = {
    title?: ReactNode;
    content?: ReactNode;
    style?: CSSProperties;
    classname?: string;
    actions?: Array<ReactNode>;
    extra?: ReactNode;
    hoverable?: boolean;
    size?: CardSize;
    meta?: {
        avatar?: ReactNode;
        title?: ReactNode;
        description?: ReactNode;
        style?: CSSProperties;
    };
};
