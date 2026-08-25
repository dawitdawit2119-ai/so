"use client";
import {
  Copy,
  Download,
  Trash2,
  CheckCircle2,
  FileText,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/shared/common/ui/button";
import { Badge } from "@/shared/common/ui/badge";
import { useTranslation } from "react-i18next";

interface OCRResultPanelProps {
  text: string;
  isProcessing: boolean;
  onCopy: () => void;
  onDownload: () => void;
  onClear: () => void;
  error: string | null;
}

export function OCRResultPanel({
  text,
  isProcessing,
  onCopy,
  onDownload,
  onClear,
  error,
}: OCRResultPanelProps) {
  const { t } = useTranslation();
  const wordCount = text ? text.split(/\s+/).filter(Boolean).length : 0;
  const charCount = text ? text.length : 0;

  const uiLabels = {
    title: t("dms.documents.ocr.extractedText", "Extracted Text"),
    words: t("dms.documents.ocr.words", "words"),
    copy: t("dms.documents.ocr.copy", "Copy"),
    download: t("dms.documents.ocr.download", "Download"),
    clear: t("dms.documents.ocr.clear", "Clear"),
    processingWait: t("dms.documents.ocr.processingWait", "Processing your image... This may take a few moments."),
    errorDuringProcessing: t("dms.documents.ocr.errorDuringProcessing", "An error occurred during processing."),
    resultsPlaceholder: t("dms.documents.ocr.resultsPlaceholder", "Extracted text will appear here. Upload an image and click 'Extract Text' to begin."),
    textExtracted: t("dms.documents.ocr.textExtracted", "Text extracted"),
    characters: t("dms.documents.ocr.characters", "characters"),
    processingError: t("dms.documents.ocr.processingError", "Processing Error"),
    noTextExtracted: t("dms.documents.ocr.noTextExtracted", "No text extracted yet"),
    uploadToBeginDesc: t("dms.documents.ocr.uploadToBeginDesc", "Upload an image containing text and click 'Extract Text' to begin OCR processing."),
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-dms-accent" />
          <h3 className="text-lg font-semibold text-dms-text-strong">
            {uiLabels.title}
          </h3>
          {text && (
            <Badge variant="outline" className="bg-[#E8F5E9] text-[#107C41]">
              {wordCount} {uiLabels.words}
            </Badge>
          )}
        </div>
        
        {text && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onCopy}
              className="flex items-center gap-2"
            >
              <Copy className="h-4 w-4" />
              {uiLabels.copy}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onDownload}
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              {uiLabels.download}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onClear}
              className="flex items-center gap-2"
            >
              <Trash2 className="h-4 w-4" />
              {uiLabels.clear}
            </Button>
          </div>
        )}
      </div>

      <div className="flex-1 relative">
        <div
          className={`h-full rounded-lg border ${
            error
              ? "border-[#A4262C] bg-[#FEF6F6]"
              : "border-dms-border bg-dms-surface"
          }`}
        >
          <textarea
            value={text}
            readOnly={isProcessing}
            onChange={() => {}}
            placeholder={
              isProcessing
                ? uiLabels.processingWait
                : error
                ? uiLabels.errorDuringProcessing
                : uiLabels.resultsPlaceholder
            }
            className="w-full h-full resize-none rounded-lg p-4 text-sm text-dms-text-strong bg-transparent border-none focus:outline-none focus:ring-0 min-h-[300px]"
          />
        </div>

        {text && !isProcessing && !error && (
          <div className="absolute bottom-4 left-4 right-4">
            <div className="flex items-center justify-between bg-dms-surface/90 backdrop-blur-sm rounded-lg p-3 border border-dms-border">
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#107C41]" />
                  <span className="text-dms-text-secondary">{uiLabels.textExtracted}</span>
                </div>
                <div className="text-dms-text-secondary">•</div>
                <div className="text-dms-text-secondary">{charCount} {uiLabels.characters}</div>
                <div className="text-dms-text-secondary">•</div>
                <div className="text-dms-text-secondary">{wordCount} {uiLabels.words}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-[#A4262C] bg-[#FEF6F6] p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-[#A4262C] flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-[#A4262C]">
                {uiLabels.processingError}
              </p>
              <p className="mt-1 text-sm text-dms-text-secondary">{error}</p>
            </div>
          </div>
        </div>
      )}

      {!text && !isProcessing && !error && (
        <div className="rounded-lg border border-dms-border bg-dms-bg p-6">
          <div className="text-center">
            <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-dms-hover flex items-center justify-center">
              <FileText className="h-6 w-6 text-dms-text-secondary" />
            </div>
            <h4 className="text-sm font-semibold text-dms-text-strong mb-2">
              {uiLabels.noTextExtracted}
            </h4>
            <p className="text-sm text-dms-text-secondary max-w-md mx-auto">
              {uiLabels.uploadToBeginDesc}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}