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
