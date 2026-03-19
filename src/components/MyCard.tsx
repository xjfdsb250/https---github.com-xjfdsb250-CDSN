import { Card } from "antd";
import type { MyCardProps } from "@/type";

function MyCard(props: MyCardProps) {
    const cardClassName = ["my-card", props.classname].filter(Boolean).join(" ");
    const extra = props.extra ? <div className="my-card-setting">{props.extra}</div> : undefined;

    return (<>
        <Card
            size={props.size ?? "small"}
            title={props.title}
            style={{ ...props.style }}
            className={cardClassName}
            hoverable={props.hoverable ?? true}
            extra={props.extra ?? extra}
            actions={props.actions ?? undefined}
        >
            <Card.Meta {...props.meta} />
            {props.content}
        </Card>
    </>)
}

export default MyCard;