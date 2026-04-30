export type RichTextPendingImage = {
    file: File;
    previewUrl: string;
};

export type RichTextEditorProps = {
    value?: string;
    onChange?: (value: string) => void;
    onImageSelect?: (image: RichTextPendingImage) => void;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
    minHeight?: number;
};
