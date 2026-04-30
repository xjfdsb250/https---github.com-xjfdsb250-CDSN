import {
    createArticleApi,
    getArticleCategoriesApi,
    getArticleTagsApi,
    uploadArticleContentImageApi,
    uploadArticleCoverApi,
} from "@/apis";
import {
    API_BASE_URL,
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
    ArticleImageUploadData,
    ArticleTagData,
    CreateArticleRequest,
    RichTextPendingImage,
} from "@/type";
import { Form, message, Upload } from "antd";
import type { UploadFile, UploadProps } from "antd";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const INITIAL_FORM_VALUES: ArticleEditorFormValues = {
    type: "ARTICLE",
    title: "",
    summary: "",
    visibility: "PUBLIC",
    categoryId: undefined,
    allowComment: true,
    tags: [],
    contentHtml: "",
};

const normalizeOptionalText = (value: string) => {
    const normalizedValue = value.trim();
    return normalizedValue ? normalizedValue : null;
};

const normalizeTags = (tags: string[]) => {
    return Array.from(new Set(tags.map((tag) => tag.trim()).filter(Boolean))).slice(0, ARTICLE_TEXT.tagMaxCount);
};

const normalizeContentHtml = (html: string) => {
    const normalizedHtml = html.trim();

    return hasEditorContent(normalizedHtml) ? normalizedHtml : "";
};

const isObjectUrl = (url: string | null): url is string => {
    return Boolean(url?.startsWith("blob:"));
};

const isAbsoluteResourceUrl = (url: string) => {
    return /^(https?:|data:|blob:)/i.test(url);
};

const buildResourceUrl = (url: string | null) => {
    const normalizedUrl = url?.trim();

    if (!normalizedUrl) {
        return null;
    }

    if (isAbsoluteResourceUrl(normalizedUrl) || normalizedUrl.startsWith(API_BASE_URL)) {
        return normalizedUrl;
    }

    const normalizedBaseUrl = API_BASE_URL.replace(/\/$/, "");
    const normalizedPath = normalizedUrl.startsWith("/") ? normalizedUrl : `/${normalizedUrl}`;

    return `${normalizedBaseUrl}${normalizedPath}`;
};

const buildContentText = (html: string) => {
    const normalizedHtml = html
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/(p|div|h[1-6]|li|blockquote)>/gi, "$&\n");

    if (typeof document === "undefined") {
        return normalizedHtml
            .replace(/<[^>]*>/g, " ")
            .replace(/&nbsp;/g, " ")
            .replace(/\s+\n/g, "\n")
            .replace(/\n{3,}/g, "\n\n")
            .replace(/[ \t]{2,}/g, " ")
            .trim();
    }

    const container = document.createElement("div");
    container.innerHTML = normalizedHtml;

    return (container.textContent ?? "")
        .replace(/\u00a0/g, " ")
        .replace(/\s+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .replace(/[ \t]{2,}/g, " ")
        .trim();
};

const hasEditorContent = (html: string) => {
    return Boolean(buildContentText(html) || /<img\b[^>]*src=/i.test(html));
};

const buildTocJson = (html: string) => {
    if (typeof document === "undefined") {
        const headingMatches = Array.from(html.matchAll(/<h([1-6])[^>]*>(.*?)<\/h\1>/gi));
        const fallbackHeadings = headingMatches.map((match) => ({
            level: Number(match[1]),
            title: buildContentText(match[2]),
        })).filter((item) => item.title);

        return fallbackHeadings.length ? JSON.stringify(fallbackHeadings) : null;
    }

    const container = document.createElement("div");
    container.innerHTML = html;

    const headings = Array.from(container.querySelectorAll("h1,h2,h3,h4,h5,h6"))
        .map((heading) => ({
            level: Number(heading.tagName.slice(1)),
            title: (heading.textContent ?? "").trim(),
        }))
        .filter((item) => item.title);

    return headings.length ? JSON.stringify(headings) : null;
};

const dataUrlToFile = (dataUrl: string, index: number) => {
    const [metadata = "", data = ""] = dataUrl.split(",");
    const mimeType = metadata.match(/data:(.*?);base64/)?.[1] ?? "image/png";
    const binaryString = atob(data);
    const bytes = new Uint8Array(binaryString.length);

    for (let byteIndex = 0; byteIndex < binaryString.length; byteIndex += 1) {
        bytes[byteIndex] = binaryString.charCodeAt(byteIndex);
    }

    const extension = mimeType.split("/")[1] || "png";
    return new File([bytes], `content-image-${index}.${extension}`, { type: mimeType });
};

const getUploadedImageUrl = (response: ApiResponse<ArticleImageUploadData>) => {
    if (response?.code !== 200 || !response.data?.imageUrl) {
        throw new Error(response?.message || ARTICLE_EDITOR_TEXT.imageUploadFailed);
    }

    return buildResourceUrl(response.data.imageUrl) ?? response.data.imageUrl;
};

const buildSubmitPayload = (
    values: ArticleEditorFormValues,
    action: ArticleEditorSubmissionAction,
    coverUrl: string | null,
): CreateArticleRequest => {
    const normalizedContentHtml = normalizeContentHtml(values.contentHtml);
    const normalizedTags = normalizeTags(values.tags);
    const contentText = normalizeOptionalText(buildContentText(normalizedContentHtml));

    return {
        type: values.type,
        title: normalizeOptionalText(values.title),
        summary: normalizeOptionalText(values.summary),
        coverUrl,
        visibility: values.visibility,
        categoryId: values.categoryId ?? null,
        allowComment: values.allowComment,
        status: action === "publish" ? ARTICLE_TEXT.publishedStatus : ARTICLE_TEXT.draftStatus,
        contentText,
        contentMarkdown: null,
        contentHtml: normalizeOptionalText(normalizedContentHtml),
        tocJson: buildTocJson(normalizedContentHtml),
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
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
    const coverPreviewUrlRef = useRef<string | null>(null);
    const pendingContentImagesRef = useRef<Map<string, File>>(new Map());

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

    useEffect(() => {
        coverPreviewUrlRef.current = coverPreviewUrl;
    }, [coverPreviewUrl]);

    useEffect(() => {
        const pendingContentImages = pendingContentImagesRef.current;

        return () => {
            if (isObjectUrl(coverPreviewUrlRef.current)) {
                URL.revokeObjectURL(coverPreviewUrlRef.current);
            }
            pendingContentImages.forEach((_, previewUrl) => {
                if (isObjectUrl(previewUrl)) {
                    URL.revokeObjectURL(previewUrl);
                }
            });
            pendingContentImages.clear();
        };
    }, []);

    const currentValues = formValues ?? INITIAL_FORM_VALUES;
    const normalizedTags = useMemo(() => normalizeTags(currentValues.tags), [currentValues.tags]);
    const contentText = useMemo(() => buildContentText(currentValues.contentHtml), [currentValues.contentHtml]);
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

    const coverUploadFileList = useMemo<UploadFile[]>(() => {
        if (!coverPreviewUrl) {
            return [];
        }

        return [{
            uid: "article-cover",
            name: coverFile?.name ?? ARTICLE_EDITOR_TEXT.coverPreviewTitle,
            status: "done",
            url: coverPreviewUrl,
        }];
    }, [coverFile?.name, coverPreviewUrl]);

    const handleCoverBeforeUpload = useCallback<NonNullable<UploadProps["beforeUpload"]>>((file) => {
        if (!file.type.startsWith("image/")) {
            message.error(ARTICLE_EDITOR_TEXT.coverUploadInvalid);
            return Upload.LIST_IGNORE;
        }

        setCoverPreviewUrl((previousUrl) => {
            if (isObjectUrl(previousUrl)) {
                URL.revokeObjectURL(previousUrl);
            }

            return URL.createObjectURL(file);
        });
        setCoverFile(file);

        return false;
    }, []);

    const clearCover = useCallback(() => {
        setCoverPreviewUrl((previousUrl) => {
            if (isObjectUrl(previousUrl)) {
                URL.revokeObjectURL(previousUrl);
            }

            return null;
        });
        setCoverFile(null);
    }, []);

    const handleRemoveCover = useCallback<NonNullable<UploadProps["onRemove"]>>(() => {
        clearCover();

        return true;
    }, [clearCover]);

    const handleContentImageSelect = useCallback((image: RichTextPendingImage) => {
        pendingContentImagesRef.current.set(image.previewUrl, image.file);
    }, []);

    const handleResetForm = useCallback(() => {
        form.setFieldsValue(INITIAL_FORM_VALUES);
        clearCover();
        pendingContentImagesRef.current.forEach((_, previewUrl) => {
            if (isObjectUrl(previewUrl)) {
                URL.revokeObjectURL(previewUrl);
            }
        });
        pendingContentImagesRef.current.clear();
        message.success(ARTICLE_EDITOR_TEXT.resetSuccess);
    }, [clearCover, form]);

    const validateTitle = useCallback(async (_: unknown, value?: string) => {
        if (!isArticleMode) {
            return Promise.resolve();
        }

        if (value?.trim()) {
            return Promise.resolve();
        }

        return Promise.reject(new Error(ARTICLE_EDITOR_TEXT.titleRequired));
    }, [isArticleMode]);

    const validateContent = useCallback(async (_: unknown, value?: string) => {
        if (value && hasEditorContent(value)) {
            return Promise.resolve();
        }

        return Promise.reject(new Error(ARTICLE_EDITOR_TEXT.contentRequired));
    }, []);

    const uploadCoverImage = useCallback(async () => {
        if (!coverFile) {
            return isObjectUrl(coverPreviewUrl) ? null : coverPreviewUrl;
        }

        const response = await uploadArticleCoverApi(coverFile) as ApiResponse<ArticleImageUploadData>;
        const uploadedCoverUrl = getUploadedImageUrl(response);

        setCoverFile(null);
        setCoverPreviewUrl((previousUrl) => {
            if (isObjectUrl(previousUrl)) {
                URL.revokeObjectURL(previousUrl);
            }

            return uploadedCoverUrl;
        });

        return uploadedCoverUrl;
    }, [coverFile, coverPreviewUrl]);

    const uploadContentImages = useCallback(async (html: string) => {
        const normalizedHtml = normalizeContentHtml(html);

        if (!normalizedHtml || typeof document === "undefined") {
            return normalizedHtml;
        }

        const container = document.createElement("div");
        container.innerHTML = normalizedHtml;
        const images = Array.from(container.querySelectorAll("img"));

        for (let imageIndex = 0; imageIndex < images.length; imageIndex += 1) {
            const image = images[imageIndex];
            const imageSrc = image.getAttribute("src") ?? "";
            const pendingImageFile = pendingContentImagesRef.current.get(imageSrc)
                ?? (imageSrc.startsWith("data:image/") ? dataUrlToFile(imageSrc, imageIndex) : null);

            if (!pendingImageFile) {
                continue;
            }

            const response = await uploadArticleContentImageApi(pendingImageFile) as ApiResponse<ArticleImageUploadData>;
            const uploadedImageUrl = getUploadedImageUrl(response);

            image.setAttribute("src", uploadedImageUrl);
            pendingContentImagesRef.current.delete(imageSrc);

            if (isObjectUrl(imageSrc)) {
                URL.revokeObjectURL(imageSrc);
            }
        }

        images.forEach((image) => {
            const imageSrc = image.getAttribute("src");
            const normalizedImageSrc = buildResourceUrl(imageSrc);

            if (normalizedImageSrc) {
                image.setAttribute("src", normalizedImageSrc);
            }
        });

        return container.innerHTML;
    }, []);

    const handleFinish = useCallback(async (values: ArticleEditorFormValues) => {
        const nextAction = submissionActionRef.current;

        setIsSubmitting(true);

        try {
            const [uploadedCoverUrl, uploadedContentHtml] = await Promise.all([
                uploadCoverImage(),
                uploadContentImages(values.contentHtml),
            ]);
            const finalValues = {
                ...values,
                contentHtml: uploadedContentHtml,
            };
            const payload = buildSubmitPayload(finalValues, nextAction, uploadedCoverUrl);

            form.setFieldValue("contentHtml", uploadedContentHtml);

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
    }, [form, uploadContentImages, uploadCoverImage]);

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
        coverPreviewUrl,
        coverUploadFileList,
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
        handleCoverBeforeUpload,
        handleRemoveCover,
        handleContentImageSelect,
        handleResetForm,
        handleFinish,
        submitWithAction,
        validateTitle,
        validateContent,
    };
}

export default useArticleEditor;
