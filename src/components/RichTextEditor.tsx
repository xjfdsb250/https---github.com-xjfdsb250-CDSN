import type { RichTextEditorProps } from "@/type";
import type ReactQuillType from "react-quill-new";
import type { CSSProperties } from "react";
import { lazy, Suspense, useCallback, useMemo, useRef } from "react";
import "react-quill-new/dist/quill.snow.css";
import "./RichTextEditor.scss";

const ReactQuill = lazy(() => import("react-quill-new"));

const RICH_TEXT_EDITOR_TOOLBAR = [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    [{ align: [] }],
    ["blockquote", "code-block"],
    ["link", "image"],
    [{ color: [] }, { background: [] }],
    ["clean"],
];

const RICH_TEXT_EDITOR_FORMATS = [
    "header",
    "bold",
    "italic",
    "underline",
    "strike",
    "list",
    "bullet",
    "align",
    "blockquote",
    "code-block",
    "link",
    "image",
    "color",
    "background",
];

type RichTextQuillEditor = {
    getLength: () => number;
    getSelection: (focus?: boolean) => { index: number } | null;
    insertEmbed: (index: number, type: string, value: string, source?: string) => void;
    setSelection: (index: number, length: number, source?: string) => void;
};

const readFileAsDataUrl = (file: File) => {
    return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
            if (typeof reader.result === "string") {
                resolve(reader.result);
                return;
            }

            reject(new Error("Invalid image data"));
        };
        reader.onerror = () => reject(reader.error ?? new Error("Image read failed"));
        reader.readAsDataURL(file);
    });
};

export default function RichTextEditor({
    value = "",
    onChange,
    onImageSelect,
    placeholder,
    disabled = false,
    className,
    minHeight = 280,
}: RichTextEditorProps) {
    const editorRef = useRef<ReactQuillType | null>(null);

    const handleChange = useCallback((nextValue: string) => {
        onChange?.(nextValue);
    }, [onChange]);

    const handleImageInsert = useCallback(() => {
        const editor = editorRef.current?.getEditor() as RichTextQuillEditor | undefined;

        if (!editor) {
            return;
        }

        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/png,image/jpeg,image/gif,image/webp";

        input.onchange = () => {
            const file = input.files?.[0];

            if (!file) {
                return;
            }

            void readFileAsDataUrl(file).then((previewUrl) => {
                const selection = editor.getSelection(true);
                const insertIndex = selection?.index ?? editor.getLength();

                editor.insertEmbed(insertIndex, "image", previewUrl, "user");
                editor.setSelection(insertIndex + 1, 0, "user");
                onImageSelect?.({ file, previewUrl });
            });
        };

        input.click();
    }, [onImageSelect]);

    const modules = useMemo(() => ({
        toolbar: {
            container: RICH_TEXT_EDITOR_TOOLBAR,
            handlers: {
                image: handleImageInsert,
            },
        },
    }), [handleImageInsert]);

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
                <ReactQuill
                    ref={editorRef}
                    theme="snow"
                    value={value}
                    onChange={handleChange}
                    placeholder={placeholder}
                    readOnly={disabled}
                    modules={modules}
                    formats={RICH_TEXT_EDITOR_FORMATS}
                />
            </Suspense>
        </div>
    );
}
