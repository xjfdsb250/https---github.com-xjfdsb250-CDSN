import type { cardItemType } from "@/type";
import { defineHomeCard } from "./registry";
import { HomeCarouselContent } from "./HomeCarouselComponents";
import "./HomeCarousel.scss"

const homeCarousel: cardItemType = defineHomeCard("home-carousel", {
    classname: "home-carousel-card",
    title: null,
    content: <HomeCarouselContent />,
    extra: null,
});

export default homeCarousel;
