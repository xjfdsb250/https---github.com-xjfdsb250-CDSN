import { Card, ConfigProvider, theme } from "antd";
import type { MyCardProps } from "@/type";

function MyCard(props: MyCardProps) {
    const cardClassName = ["my-card", props.classname].filter(Boolean).join(" ");

    return (<>
        <Card
            size={props.size ?? "small"}
            title={props.title}
            style={{ ...props.style }}
            className={cardClassName}
            hoverable={props.hoverable ?? true}

        >
            <Card.Meta {...props.meta} />
            {props.content}
        </Card>
    </>)
}

export default MyCard;