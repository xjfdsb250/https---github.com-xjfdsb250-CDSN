import MyCard from "@/components/MyCard";
import type { HomeCardComponentType, MyCardProps } from "@/type";
import type { ComponentType } from "react";

export const homeCardRegistry: Record<HomeCardComponentType, ComponentType<MyCardProps>> = {
    "my-card": MyCard,
};
