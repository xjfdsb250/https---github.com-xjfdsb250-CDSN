import type { RichTextEditorProps } from "@/type";
import type { CSSProperties } from "react";
import { lazy, Suspense } from "react";
import "./RichTextEditor.scss";

const RichTextQuillEditor = lazy(() => import("./RichTextQuillEditor"));

export default function RichTextEditor({
    value = "",
    onChange,
    onImageSelect,
    placeholder,
    disabled = false,
    className,
    minHeight = 280,
}: RichTextEditorProps) {
    const editorClassName = [
        "rich-text-editor",
        disabled ? "rich-text-editor--disabled" : "",
        className ?? "",
    ].filter(Boolean).join(" ");

    const editorStyle = {
        "--rich-text-editor-min-height": `${minHeight}px`,
    } as CSSProperties;

    return (
        <div className={editorClassName} style={editorStyle}>
            <Suspense fallback={<div className="rich-text-editor__loading" />}>
                <RichTextQuillEditor
                    value={value}
                    onChange={onChange}
                    onImageSelect={onImageSelect}
                    placeholder={placeholder}
                    disabled={disabled}
                />
            </Suspense>
        </div>
    );
}
