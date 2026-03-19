import type { CardSize } from "antd/es/card/Card";
import type { ReactNode, CSSProperties } from "react";

export type cardItemType = {
    key: number;
    column: 'left' | 'center' | 'right';
    data: any;
};

export type MyCardProps = {
    title: ReactNode;
    content: ReactNode;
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
