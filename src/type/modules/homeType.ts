import type { ArticleVisibility } from "./articleType";

export type HomeCarouselActionKey =
    | "friends"
    | "profile"
    | "notifications"
    | "guestbook"
    | "user-space";

export type HomeCarouselTheme = "ocean" | "sunset" | "forest";

export type HomeCarouselSlide = {
    key: string;
    eyebrow: string;
    title: string;
    description: string;
    primaryActionLabel: string;
    primaryActionKey: HomeCarouselActionKey;
    secondaryActionLabel?: string;
    secondaryActionKey?: HomeCarouselActionKey;
    highlights: string[];
    theme: HomeCarouselTheme;
};

export type HomeArticleMetricItem = {
    label: string;
    value: string;
};

export type HomeArticleCardItem = {
    articleId: number;
    title: string;
    summary: string;
    coverUrl: string;
    authorName: string;
    typeLabel: string;
    visibility: ArticleVisibility;
    visibilityLabel: string;
    visibilityTagColor: string;
    publishedAt: string;
    tags: string[];
    metricItems: HomeArticleMetricItem[];
};
