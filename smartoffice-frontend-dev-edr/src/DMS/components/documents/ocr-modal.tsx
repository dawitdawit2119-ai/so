import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/shared/common/ui/dialog';
import { Button } from '@/shared/common/ui/button';
import { Loader2, FileText, Copy, Check, Languages } from 'lucide-react';
import { toast } from 'sonner';
import { extractTextFromFile, isOcrSupported } from '@/DMS/services/ocrService';
import { useTranslation } from 'react-i18next';
import { useErrorHandler } from '@/shared/hooks/useErrorHandler';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/common/ui/select';

interface OcrModalProps {
  open: boolean;
  onClose: () => void;
  file: File | null;
  token?: string;
}

export function OcrModal({ open, onClose, file, token }: OcrModalProps) {
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const [loading, setLoading] = React.useState(false);
  const [extractedText, setExtractedText] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [language, setLanguage] = React.useState<'eng' | 'amh'>('eng');

  const handleExtract = React.useCallback(async () => {
    if (!file) {
      setError(t('dms.documents.ocr.noFileSelected'));
      return;
    }

    if (!isOcrSupported(file)) {
      setError(t('dms.documents.ocr.fileTypeNotSupported'));
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setExtractedText('');

      const result = await extractTextFromFile(file, language, token);
      setExtractedText(result.text || t('dms.documents.ocr.noTextDetected'));

      if (result.text) {
        toast.success(t('dms.documents.ocr.ocrCompleted'));
      } else {
        toast.warning(t('dms.documents.ocr.noTextDetected'));
      }
    } catch (err: any) {
      const errorMessage = err?.message || t('dms.documents.ocr.failedTryAgain');
      setError(errorMessage);
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [file, language, token, t, handleError]);

  const handleCopy = React.useCallback(async () => {
    if (!extractedText) return;

    try {
      await navigator.clipboard.writeText(extractedText);
      setCopied(true);
      toast.success(t('dms.documents.ocr.copiedToClipboard'));
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      handleError(err);
    }
  }, [extractedText, t, handleError]);

  const handleClose = React.useCallback(() => {
    setExtractedText('');
    setError(null);
    setLoading(false);
    setCopied(false);
    onClose();
  }, [onClose]);

  React.useEffect(() => {
    if (open && file) {
      handleExtract();
    }
  }, [open, file]);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {t('dms.documents.ocr.extractText')}
          </DialogTitle>
          <DialogDescription>
            {t('dms.documents.ocr.extractFromFile', { fileName: file?.name ?? t('dms.documents.ocr.theSelectedFile') })}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 flex flex-col gap-4 overflow-hidden">
          {/* Language Selector */}
          <div className="flex items-center gap-3">
            <Languages className="h-4 w-4 text-dms-text-secondary" />
            <Select value={language} onValueChange={(val) => setLanguage(val as 'eng' | 'amh')}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder={t('dms.documents.ocr.selectLanguage')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="eng">{t('dms.documents.ocr.english')}</SelectItem>
                <SelectItem value="amh">{t('dms.documents.ocr.amharic')}</SelectItem>
              </SelectContent>
            </Select>
            <Button
              onClick={handleExtract}
              disabled={loading || !file}
              size="sm"
              variant="outline"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('dms.documents.ocr.performing')}
                </>
              ) : (
                t('dms.documents.ocr.reExtract')
              )}
            </Button>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center space-y-3">
                <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
                <p className="text-sm text-dms-text-secondary">
                  {t('dms.documents.ocr.performing')}
                </p>
                <p className="text-xs text-dms-text-secondary">
                  {t('dms.documents.ocr.mayTakeAMoment')}
                </p>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center space-y-2">
                <div className="text-red-500 text-sm font-medium">{error}</div>
                <Button onClick={handleExtract} size="sm" variant="outline">
                  {t('dms.documents.ocr.tryAgain')}
                </Button>
              </div>
            </div>
          )}

          {/* Extracted Text */}
          {extractedText && !loading && (
            <div className="flex-1 flex flex-col gap-2 overflow-hidden">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">{t('dms.documents.ocr.extractedText')}:</label>
                <Button
                  onClick={handleCopy}
                  size="sm"
                  variant="ghost"
                  className="gap-2"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      {t('dms.documents.ocr.copied')}
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      {t('dms.documents.ocr.copy')}
                    </>
                  )}
                </Button>
              </div>
              <div className="flex-1 overflow-auto border rounded-md p-4 bg-dms-surface-secondary bg-dms-surface">
                <pre className="text-sm whitespace-pre-wrap wrap-break-word font-mono">
                  {extractedText}
                </pre>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button onClick={handleClose} variant="outline">
            {t('dms.documents.ocr.close')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
