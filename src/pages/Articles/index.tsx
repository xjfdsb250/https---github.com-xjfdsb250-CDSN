import useArticleEditor from "@/hooks/useArticleEditor";
import { ARTICLE_TEXT } from "@/constants";
import AgentChat from "@/components/AgentChat";
import RichTextEditor from "@/components/RichTextEditor";
import type { ArticleEditorFormValues } from "@/type";
import { RocketOutlined } from "@ant-design/icons";
import { Alert, Button, Form, Input, Popconfirm, Radio, Select, Spin, Switch, Tag, Upload } from "antd";
import type { ComponentProps } from "react";
import "./index.scss";

const { TextArea } = Input;

type ArticleSummaryInputProps = ComponentProps<typeof TextArea> & {
    buttonLabel: string;
    canGenerate: boolean;
    isGenerating: boolean;
    onGenerate: () => void;
};

function ArticleSummaryInput({
    buttonLabel,
    canGenerate,
    isGenerating,
    onGenerate,
    ...textareaProps
}: ArticleSummaryInputProps) {
    return (
        <div className="articles-page__ai-textarea">
            <TextArea {...textareaProps} />
            <Button
                type="text"
                shape="circle"
                className="articles-page__ai-field-button"
                icon={<RocketOutlined />}
                aria-label={buttonLabel}
                title={buttonLabel}
                loading={isGenerating}
                disabled={!canGenerate}
                onClick={onGenerate}
            />
        </div>
    );
}

export default function Articles() {
    const {
        form,
        text,
        currentValues,
        isArticleMode,
        isMetadataLoading,
        isSubmitting,
        isDeleting,
        isSummaryGenerating,
        isContentGenerating,
        agentOpenSignal,
        canGenerateSummary,
        isUpdateMode,
        coverPreviewUrl,
        coverUploadFileList,
        submissionAction,
        categoryOptions,
        tagOptions,
        previewItems,
        normalizedTags,
        latestSubmissionResult,
        handleTagChange,
        handleCoverBeforeUpload,
        handleRemoveCover,
        handleContentImageSelect,
        handleResetForm,
        handleDeleteArticle,
        handleOpenAgentChat,
        handleGenerateSummary,
        handleGenerateContent,
        handleFinish,
        submitWithAction,
        validateTitle,
        validateContent,
    } = useArticleEditor();

    return (
        <section className="articles-page">
            <article className="articles-page__shell">
                <div className="articles-page__cover" />

                <div className="articles-page__body">
                    <header className="articles-page__header">
                        <div className="articles-page__header-copy">
                            <h1>{text.title}</h1>
                            <p>{text.description}</p>
                        </div>
                    </header>

                    <div className="articles-page__panel">
                        <div className="articles-page__layout">
                            <div className="articles-page__form-shell">
                                <Spin spinning={isMetadataLoading}>

                                    <Form<ArticleEditorFormValues>
                                        form={form}
                                        layout="vertical"
                                        className="articles-page__form"
                                        onFinish={handleFinish}
                                        autoComplete="off"
                                    >
                                        <div className="articles-page__panel-header">
                                            <h2>{text.formTitle}</h2>
                                            <span>{isArticleMode ? text.articleTypeHelp : text.postTypeHelp}</span>
                                        </div>

                                        <Form.Item<ArticleEditorFormValues> label={text.typeLabel} name="type">
                                            <Radio.Group optionType="button" buttonStyle="solid">
                                                <Radio.Button value="ARTICLE">{text.typeArticle}</Radio.Button>
                                                <Radio.Button value="POST">{text.typePost}</Radio.Button>
                                            </Radio.Group>
                                        </Form.Item>

                                        <div className="articles-page__grid">
                                            <Form.Item<ArticleEditorFormValues>
                                                className="articles-page__grid-span-3"
                                                label={text.titleLabel}
                                                name="title"
                                                rules={[
                                                    { validator: validateTitle },
                                                    { max: ARTICLE_TEXT.titleMaxLength, message: text.titleMaxLengthMessage },
                                                ]}
                                            >
                                                <Input
                                                    placeholder={text.titlePlaceholder}
                                                    suffix={(
                                                        <Button
                                                            type="text"
                                                            shape="circle"
                                                            className="articles-page__ai-field-button"
                                                            icon={<RocketOutlined />}
                                                            aria-label={text.askAiButton}
                                                            title={text.askAiButton}
                                                            onClick={handleOpenAgentChat}
                                                        />
                                                    )}
                                                />
                                            </Form.Item>

                                            <Form.Item<ArticleEditorFormValues>
                                                className="articles-page__grid-span-3"
                                                label={text.summaryLabel}
                                                name="summary"
                                                rules={[{ max: ARTICLE_TEXT.summaryMaxLength, message: text.summaryMaxLengthMessage }]}
                                            >
                                                <ArticleSummaryInput
                                                    placeholder={text.summaryPlaceholder}
                                                    autoSize={{ minRows: 3, maxRows: 5 }}
                                                    buttonLabel={text.summarizeButton}
                                                    canGenerate={canGenerateSummary && !isSubmitting && !isDeleting && !isContentGenerating}
                                                    isGenerating={isSummaryGenerating}
                                                    onGenerate={handleGenerateSummary}
                                                />
                                            </Form.Item>

                                            <Form.Item className="articles-page__grid-span-3" label={text.coverLabel}>
                                                <Upload
                                                    accept="image/png,image/jpeg,image/gif,image/webp"
                                                    listType="picture-card"
                                                    maxCount={1}
                                                    fileList={coverUploadFileList}
                                                    beforeUpload={handleCoverBeforeUpload}
                                                    onRemove={handleRemoveCover}
                                                >
                                                    {coverUploadFileList.length ? null : text.coverUploadButton}
                                                </Upload>
                                            </Form.Item>

                                            <Form.Item<ArticleEditorFormValues> label={text.visibilityLabel} name="visibility">
                                                <Select
                                                    options={[
                                                        { label: text.visibilityPublic, value: "PUBLIC" },
                                                        { label: text.visibilityPrivate, value: "PRIVATE" },
                                                        { label: text.visibilityFollowers, value: "FOLLOWERS" },
                                                    ]}
                                                />
                                            </Form.Item>

                                            <Form.Item<ArticleEditorFormValues> label={text.categoryLabel} name="categoryId">
                                                <Select
                                                    allowClear
                                                    placeholder={text.categoryPlaceholder}
                                                    options={categoryOptions.map((item) => ({
                                                        label: item.name,
                                                        value: item.categoryId,
                                                    }))}
                                                />
                                            </Form.Item>

                                            <Form.Item<ArticleEditorFormValues>
                                                label={text.allowCommentLabel}
                                                name="allowComment"
                                                valuePropName="checked"
                                            >
                                                <Switch checkedChildren={text.allowCommentChecked} unCheckedChildren={text.allowCommentUnchecked} />
                                            </Form.Item>

                                            <Form.Item<ArticleEditorFormValues>
                                                className="articles-page__grid-span-3"
                                                label={text.tagsLabel}
                                                name="tags"
                                            >
                                                <Select
                                                    mode="tags"
                                                    placeholder={text.tagsPlaceholder}
                                                    value={currentValues.tags}
                                                    onChange={handleTagChange}
                                                    options={tagOptions.map((item) => ({
                                                        label: item.name,
                                                        value: item.name,
                                                    }))}
                                                />
                                            </Form.Item>
                                        </div>

                                        <Form.Item<ArticleEditorFormValues>
                                            label={text.contentLabel}
                                            name="contentHtml"
                                            rules={[{ validator: validateContent }]}
                                        >
                                            <RichTextEditor
                                                placeholder={text.contentPlaceholder}
                                                minHeight={320}
                                                onImageSelect={handleContentImageSelect}
                                            />
                                        </Form.Item>

                                        <div className="articles-page__actions">
                                            <Button
                                                icon={<RocketOutlined />}
                                                onClick={handleGenerateContent}
                                                loading={isContentGenerating}
                                                disabled={isDeleting || isSubmitting || isSummaryGenerating}
                                            >
                                                {isContentGenerating ? text.smartWritingButton : text.smartWriteButton}
                                            </Button>
                                            <Button onClick={handleResetForm} disabled={isDeleting}>{text.resetButton}</Button>
                                            {isUpdateMode ? (
                                                <Popconfirm
                                                    title={text.deleteConfirmTitle}
                                                    description={text.deleteConfirmContent}
                                                    okText={text.deleteButton}
                                                    cancelText={text.deleteCancelButton}
                                                    okButtonProps={{ danger: true, loading: isDeleting }}
                                                    onConfirm={() => {
                                                        void handleDeleteArticle();
                                                    }}
                                                >
                                                    <Button danger loading={isDeleting} disabled={isSubmitting}>
                                                        {isDeleting ? text.deletingButton : text.deleteButton}
                                                    </Button>
                                                </Popconfirm>
                                            ) : null}
                                            <Button
                                                onClick={() => submitWithAction("draft")}
                                                loading={isSubmitting && submissionAction === "draft"}
                                                disabled={isDeleting || isContentGenerating}
                                            >
                                                {text.draftButton}
                                            </Button>
                                            <Button
                                                type="primary"
                                                onClick={() => submitWithAction("publish")}
                                                loading={isSubmitting && submissionAction === "publish"}
                                                disabled={isDeleting || isContentGenerating}
                                            >
                                                {text.publishingButton}
                                            </Button>
                                        </div>
                                    </Form>
                                </Spin>
                            </div>

                            <aside className="articles-page__preview">
                                <div className="articles-page__panel-header">
                                    <h2>{text.previewTitle}</h2>
                                    <span>{text.previewHint}</span>
                                </div>

                                <div className="articles-page__preview-grid">
                                    {previewItems.map((item) => (
                                        <div key={item.label} className="articles-page__preview-card">
                                            <span>{item.label}</span>
                                            <strong>{item.value}</strong>
                                        </div>
                                    ))}
                                </div>

                                <div className="articles-page__preview-section">
                                    <h3>{text.coverPreviewTitle}</h3>
                                    {coverPreviewUrl ? (
                                        <div className="articles-page__cover-preview">
                                            <img src={coverPreviewUrl} alt={text.coverPreviewTitle} />
                                        </div>
                                    ) : (
                                        <span className="articles-page__muted">{text.coverEmptyPreview}</span>
                                    )}
                                </div>

                                <div className="articles-page__preview-section">
                                    <h3>{text.tagsLabel}</h3>
                                    <div className="articles-page__tag-list">
                                        {normalizedTags.length ? normalizedTags.map((tag) => (
                                            <Tag key={tag}>{tag}</Tag>
                                        )) : (
                                            <span className="articles-page__muted">{text.tagEmpty}</span>
                                        )}
                                    </div>
                                </div>

                                {latestSubmissionResult ? (
                                    <Alert
                                        className="articles-page__result-alert"
                                        type="success"
                                        showIcon
                                        message={text.latestResultTitle}
                                        description={`${latestSubmissionResult.title || text.latestResultFallbackTitle} / #${latestSubmissionResult.articleId} / ${latestSubmissionResult.status === ARTICLE_TEXT.publishedStatus ? text.latestResultPublished : text.latestResultDraft}`}
                                    />
                                ) : null}
                            </aside>
                        </div>
                    </div>
                </div>
            </article>
            <AgentChat openSignal={agentOpenSignal} />
        </section>
    );
}
