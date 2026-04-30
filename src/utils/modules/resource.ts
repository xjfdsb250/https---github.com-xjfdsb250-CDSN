import { API_BASE_URL } from "@/constants";

const isAbsoluteResourceUrl = (url: string) => {
    return /^(https?:|data:|blob:)/i.test(url);
};

export const buildResourceUrl = (url?: string | null) => {
    const normalizedUrl = url?.trim();

    if (!normalizedUrl) {
        return "";
    }

    if (isAbsoluteResourceUrl(normalizedUrl) || normalizedUrl.startsWith(API_BASE_URL)) {
        return normalizedUrl;
    }

    const normalizedBaseUrl = API_BASE_URL.replace(/\/$/, "");
    const normalizedPath = normalizedUrl.startsWith("/") ? normalizedUrl : `/${normalizedUrl}`;

    return `${normalizedBaseUrl}${normalizedPath}`;
};
