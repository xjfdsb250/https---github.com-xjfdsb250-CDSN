import { CARD_TEXT } from "@/constants";
import type { MyCardProps } from "@/type";
import { DownOutlined, UpOutlined } from "@ant-design/icons";
import { Button, Card } from "antd";
import { useState } from "react";
import "./MyCard.scss";

function MyCard(props: MyCardProps) {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const cardClassName = ["my-card", props.classname, isCollapsed ? "is-collapsed" : ""].filter(Boolean).join(" ");
    const bodyContentStyle = {
        pointerEvents: isCollapsed ? "none" : "auto",
    } as const;

    const collapseExtra = (
        <Button
            type="text"
            size="small"
            className="my-card-toggle-btn"
            icon={isCollapsed ? <DownOutlined /> : <UpOutlined />}
            aria-label={isCollapsed ? CARD_TEXT.expand : CARD_TEXT.collapse}
            onClick={(event) => {
                event.stopPropagation();
                setIsCollapsed((previous) => !previous);
            }}
        />
    );

    const hasMeta = Boolean(props.meta);

    return (
        <Card
            size={props.size ?? "small"}
            title={props.title ?? null}
            style={{ ...props.style }}
            className={cardClassName}
            hoverable={props.hoverable ?? true}
            extra={props.extra === undefined ? collapseExtra : props.extra}
            actions={props.actions ?? undefined}
        >
            <div
                className="my-card-body-content"
                aria-hidden={isCollapsed}
                style={bodyContentStyle}
            >
                {hasMeta ? <Card.Meta {...props.meta} /> : null}
                {props.content}
            </div>
        </Card>
    );
}

export default MyCard;
