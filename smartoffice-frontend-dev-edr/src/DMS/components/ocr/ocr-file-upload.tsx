"use client";

import * as React from "react";
import { useTranslation } from "react-i18next";
import { UploadCloud, Image as ImageIcon, X } from "lucide-react";
import { Button } from "@/shared/common/ui/button";

interface OCRFileUploadProps {
  file: File | null;
  previewUrl: string | null;
  onFileSelect: (file: File | null) => void;
  isProcessing: boolean;
}

export function OCRFileUpload({
  file,
  previewUrl,
  onFileSelect,
  isProcessing,
}: OCRFileUploadProps) {
  const { t } = useTranslation();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = React.useState(false);

  const uiLabels = React.useMemo(
    () => ({
      title: t("dms.documents.ocr.inputImage", "Input image"),
      dropHint: t("dms.documents.ocr.clickToChoose", "Click 'Choose file' to upload an image"),
      browse: t("dms.documents.ocr.chooseFile", "Choose file"),
      supportText: t("dms.documents.ocr.supports", "Supports: PNG, JPG, WebP"),
      previewAlt: t("common.preview", "Preview"),
    }),
    [t],
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    if (selectedFile && selectedFile.type.startsWith("image/")) {
      onFileSelect(selectedFile);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type.startsWith("image/")) {
      onFileSelect(droppedFile);
    }
  };

  const handleRemoveFile = () => {
    onFileSelect(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {!file ? (
        <div
          className={`rounded-lg border-2 border-dashed transition-all duration-200 ${
            dragOver
              ? "border-dms-accent bg-[#E1F5FE]"
              : "border-dms-border hover:border-dms-accent hover:bg-dms-bg"
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <div className="mb-4 rounded-full bg-dms-hover p-4">
              <UploadCloud className="h-8 w-8 text-dms-text-secondary" />
            </div>
            <div className="mb-2">
              <p className="text-sm font-semibold text-dms-text-strong">
                {uiLabels.title}
              </p>
              <p className="mt-1 text-sm text-dms-text-secondary">{uiLabels.dropHint}</p>
            </div>
            <p className="mt-2 text-xs text-[#8A8886]">
              {uiLabels.supportText}
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => inputRef.current?.click()}
              disabled={isProcessing}
            >
              {uiLabels.browse}
            </Button>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-dms-border bg-dms-surface p-4">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-md bg-[#E1F5FE]">
                <ImageIcon className="h-6 w-6 text-dms-accent" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-dms-text-strong">
                  {file.name}
                </p>
                <p className="mt-1 text-xs text-dms-text-secondary">
                  {(file.size / 1024).toFixed(1)} KB •{" "}
                  {file.type.replace("image/", "").toUpperCase()}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRemoveFile}
              disabled={isProcessing}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {previewUrl && (
            <div className="mt-4 overflow-hidden rounded-md border border-dms-border">
              <img
                src={previewUrl}
                alt={uiLabels.previewAlt}
                className="w-full object-contain max-h-64"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
