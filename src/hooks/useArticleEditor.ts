import {
    createArticleApi,
    getArticleCategoriesApi,
    getArticleTagsApi,
} from "@/apis";
import {
    ARTICLE_EDITOR_TEXT,
    ARTICLE_TEXT,
    COMMON_TEXT,
} from "@/constants";
import type {
    ApiResponse,
    ArticleCategoryData,
    ArticleData,
    ArticleEditorFormValues,
    ArticleEditorPreviewItem,
    ArticleEditorSubmissionAction,
    ArticleEditorSubmissionResult,
    ArticleTagData,
    CreateArticleRequest,
} from "@/type";
import { Form, message } from "antd";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const INITIAL_FORM_VALUES: ArticleEditorFormValues = {
    type: "ARTICLE",
    title: "",
    summary: "",
    coverUrl: "",
    visibility: "PUBLIC",
    categoryId: undefined,
    allowComment: true,
    tags: [],
    contentMarkdown: "",
};

const escapeHtml = (value: string) => {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
};

const normalizeOptionalText = (value: string) => {
    const normalizedValue = value.trim();
    return normalizedValue ? normalizedValue : null;
};

const normalizeTags = (tags: string[]) => {
    return Array.from(new Set(tags.map((tag) => tag.trim()).filter(Boolean))).slice(0, ARTICLE_TEXT.tagMaxCount);
};

const buildContentText = (markdown: string) => {
    return markdown
        .replace(/```[\s\S]*?```/g, " ")
        .replace(/`([^`]+)`/g, "$1")
        .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/^#{1,6}\s+/gm, "")
        .replace(/^>\s?/gm, "")
        .replace(/[*_~]/g, "")
        .replace(/^\s*[-+*]\s+/gm, "")
        .replace(/^\s*\d+\.\s+/gm, "")
        .replace(/\n{2,}/g, "\n")
        .trim();
};

const buildContentHtml = (markdown: string) => {
    const lines = markdown
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

    if (!lines.length) {
        return null;
    }

    const html = lines.map((line) => {
        const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);

        if (headingMatch) {
            const level = headingMatch[1].length;
            return `<h${level}>${escapeHtml(headingMatch[2].trim())}</h${level}>`;
        }

        return `<p>${escapeHtml(line)}</p>`;
    }).join("");

    return html || null;
};

const buildTocJson = (markdown: string) => {
    const headings = markdown
        .split(/\r?\n/)
        .map((line) => line.match(/^(#{1,6})\s+(.+)$/))
        .filter((match): match is RegExpMatchArray => match !== null)
        .map((match) => ({
            level: match[1].length,
            title: match[2].trim(),
        }));

    return headings.length ? JSON.stringify(headings) : null;
};

const buildSubmitPayload = (
    values: ArticleEditorFormValues,
    action: ArticleEditorSubmissionAction,
): CreateArticleRequest => {
    const normalizedContentMarkdown = values.contentMarkdown.trim();
    const normalizedTags = normalizeTags(values.tags);
    const contentText = normalizeOptionalText(buildContentText(normalizedContentMarkdown));

    return {
        type: values.type,
        title: normalizeOptionalText(values.title),
        summary: normalizeOptionalText(values.summary),
        coverUrl: normalizeOptionalText(values.coverUrl),
        visibility: values.visibility,
        categoryId: values.categoryId ?? null,
        allowComment: values.allowComment,
        status: action === "publish" ? ARTICLE_TEXT.publishedStatus : ARTICLE_TEXT.draftStatus,
        contentText,
        contentMarkdown: normalizeOptionalText(normalizedContentMarkdown),
        contentHtml: buildContentHtml(normalizedContentMarkdown),
        tocJson: buildTocJson(normalizedContentMarkdown),
        tags: normalizedTags,
        mediaList: [],
    };
};

const getSubmissionSuccessText = (action: ArticleEditorSubmissionAction) => {
    return action === "publish" ? ARTICLE_EDITOR_TEXT.publishSuccess : ARTICLE_EDITOR_TEXT.draftSuccess;
};

const getSubmissionLoadingText = (action: ArticleEditorSubmissionAction) => {
    return action === "publish" ? ARTICLE_EDITOR_TEXT.publishingSubmitting : ARTICLE_EDITOR_TEXT.draftSubmitting;
};

function useArticleEditor() {
    const [form] = Form.useForm<ArticleEditorFormValues>();
    const formValues = Form.useWatch([], form) as ArticleEditorFormValues | undefined;
    const [isMetadataLoading, setIsMetadataLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submissionAction, setSubmissionAction] = useState<ArticleEditorSubmissionAction>("draft");
    const submissionActionRef = useRef<ArticleEditorSubmissionAction>("draft");
    const [categoryOptions, setCategoryOptions] = useState<ArticleCategoryData[]>([]);
    const [tagOptions, setTagOptions] = useState<ArticleTagData[]>([]);
    const [latestSubmissionResult, setLatestSubmissionResult] = useState<ArticleEditorSubmissionResult | null>(null);

    useEffect(() => {
        form.setFieldsValue(INITIAL_FORM_VALUES);
    }, [form]);

    useEffect(() => {
        let cancelled = false;

        const loadArticleMetadata = async () => {
            setIsMetadataLoading(true);

            const [categoryResponse, tagResponse] = await Promise.allSettled([
                getArticleCategoriesApi() as Promise<ApiResponse<ArticleCategoryData[]>>,
                getArticleTagsApi() as Promise<ApiResponse<ArticleTagData[]>>,
            ]);

            if (cancelled) {
                return;
            }

            if (categoryResponse.status === "fulfilled" && categoryResponse.value?.code === 200) {
                setCategoryOptions(categoryResponse.value.data ?? []);
            } else {
                setCategoryOptions([]);
                message.error(ARTICLE_EDITOR_TEXT.categoryLoadFailed);
            }

            if (tagResponse.status === "fulfilled" && tagResponse.value?.code === 200) {
                setTagOptions(tagResponse.value.data ?? []);
            } else {
                setTagOptions([]);
                message.error(ARTICLE_EDITOR_TEXT.tagLoadFailed);
            }

            setIsMetadataLoading(false);
        };

        void loadArticleMetadata().catch(() => {
            if (!cancelled) {
                setCategoryOptions([]);
                setTagOptions([]);
                setIsMetadataLoading(false);
                message.error(ARTICLE_EDITOR_TEXT.loadFailed);
            }
        });

        return () => {
            cancelled = true;
        };
    }, []);

    const currentValues = formValues ?? INITIAL_FORM_VALUES;
    const normalizedTags = useMemo(() => normalizeTags(currentValues.tags), [currentValues.tags]);
    const contentText = useMemo(() => buildContentText(currentValues.contentMarkdown), [currentValues.contentMarkdown]);
    const wordCount = useMemo(() => {
        return contentText.replace(/\s+/g, "").length;
    }, [contentText]);
    const selectedCategory = useMemo(() => {
        return categoryOptions.find((item) => item.categoryId === currentValues.categoryId) ?? null;
    }, [categoryOptions, currentValues.categoryId]);
    const isArticleMode = currentValues.type === "ARTICLE";

    const previewItems = useMemo<ArticleEditorPreviewItem[]>(() => {
        return [
            {
                label: ARTICLE_EDITOR_TEXT.typePreviewLabel,
                value: isArticleMode ? ARTICLE_EDITOR_TEXT.typeArticle : ARTICLE_EDITOR_TEXT.typePost,
            },
            {
                label: ARTICLE_EDITOR_TEXT.visibilityPreviewLabel,
                value:
                    currentValues.visibility === "FOLLOWERS"
                        ? ARTICLE_EDITOR_TEXT.visibilityFollowers
                        : currentValues.visibility === "PRIVATE"
                            ? ARTICLE_EDITOR_TEXT.visibilityPrivate
                            : ARTICLE_EDITOR_TEXT.visibilityPublic,
            },
            {
                label: ARTICLE_EDITOR_TEXT.categoryPreviewLabel,
                value: selectedCategory?.name ?? ARTICLE_EDITOR_TEXT.categoryEmpty,
            },
            {
                label: ARTICLE_EDITOR_TEXT.tagCountPreviewLabel,
                value: String(normalizedTags.length),
            },
            {
                label: ARTICLE_EDITOR_TEXT.wordCountLabel,
                value: String(wordCount),
            },
            {
                label: ARTICLE_EDITOR_TEXT.commentPreviewLabel,
                value: currentValues.allowComment ? ARTICLE_EDITOR_TEXT.allowCommentChecked : ARTICLE_EDITOR_TEXT.allowCommentUnchecked,
            },
        ];
    }, [currentValues.allowComment, currentValues.visibility, isArticleMode, normalizedTags.length, selectedCategory?.name, wordCount]);

    const handleTagChange = useCallback((tags: string[]) => {
        const nextTags = normalizeTags(tags);

        if (nextTags.length < tags.length) {
            message.warning(ARTICLE_EDITOR_TEXT.tagsLimitText);
        }

        form.setFieldValue("tags", nextTags);
    }, [form]);

    const handleResetForm = useCallback(() => {
        form.setFieldsValue(INITIAL_FORM_VALUES);
        message.success(ARTICLE_EDITOR_TEXT.resetSuccess);
    }, [form]);

    const validateTitle = useCallback(async (_: unknown, value?: string) => {
        if (!isArticleMode) {
            return Promise.resolve();
        }

        if (value?.trim()) {
            return Promise.resolve();
        }

        return Promise.reject(new Error(ARTICLE_EDITOR_TEXT.titleRequired));
    }, [isArticleMode]);

    const handleFinish = useCallback(async (values: ArticleEditorFormValues) => {
        const nextAction = submissionActionRef.current;
        const payload = buildSubmitPayload(values, nextAction);

        setIsSubmitting(true);

        try {
            const response = await createArticleApi(payload) as ApiResponse<ArticleData>;

            if (response?.code !== 200 || !response.data) {
                throw new Error(response?.message || ARTICLE_EDITOR_TEXT.submitFailed);
            }

            const latestResult: ArticleEditorSubmissionResult = {
                articleId: response.data.articleId,
                title: response.data.title,
                status: response.data.status === ARTICLE_TEXT.publishedStatus
                    ? ARTICLE_TEXT.publishedStatus
                    : ARTICLE_TEXT.draftStatus,
            };

            setLatestSubmissionResult(latestResult);
            message.success(getSubmissionSuccessText(nextAction));
        } catch (error) {
            message.error(error instanceof Error ? error.message : COMMON_TEXT.requestFailed);
        } finally {
            setIsSubmitting(false);
        }
    }, []);

    const submitWithAction = useCallback((action: ArticleEditorSubmissionAction) => {
        submissionActionRef.current = action;
        setSubmissionAction(action);
        form.submit();
    }, [form]);

    return {
        form,
        text: ARTICLE_EDITOR_TEXT,
        currentValues,
        isArticleMode,
        isMetadataLoading,
        isSubmitting,
        categoryOptions,
        tagOptions,
        previewItems,
        normalizedTags,
        contentText,
        wordCount,
        latestSubmissionResult,
        submissionAction,
        submitButtonLoadingText: getSubmissionLoadingText(submissionAction),
        handleTagChange,
        handleResetForm,
        handleFinish,
        submitWithAction,
        validateTitle,
    };
}

export default useArticleEditor;
