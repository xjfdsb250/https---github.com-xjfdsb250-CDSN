import type { CardSize } from "antd/es/card/Card";

export type cardItemType = {
    key: number;
    column: 0 | 1 | 2;
    data: any;
};

export type MyCardProps = {
    title: string;
    content: string;
    style?: React.CSSProperties;
    classname?: string;
    actions?: Array<React.ReactNode>;
    extra?: React.ReactNode;
    hoverable?: boolean;
    size?: CardSize;
    meta?: {
        avatar?: React.ReactNode;
        title?: React.ReactNode;
        description?: React.ReactNode;
    };
};
