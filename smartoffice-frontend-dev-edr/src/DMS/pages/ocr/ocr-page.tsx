import React from 'react';
import { Button } from '@/shared/common/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/common/ui/card';
import { Loader2, FileText, Copy, Check, Languages, Upload, X, Image as ImageIcon, FileOutput } from 'lucide-react';
import { toast } from 'sonner';
import { extractTextFromFile, isOcrSupported, createSearchablePdf } from '@/DMS/services/ocrService';
import { useTranslation } from 'react-i18next';
import { useErrorHandler } from '@/shared/hooks/useErrorHandler';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/common/ui/select';

export default function OcrPage() {
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const [loading, setLoading] = React.useState(false);
  const [pdfLoading, setPdfLoading] = React.useState(false);
  const [extractedText, setExtractedText] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [language, setLanguage] = React.useState<string>('eng');
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileSelect = React.useCallback((file: File) => {
    if (!isOcrSupported(file)) {
      toast.error('File type not supported for OCR. Supported types: PNG, JPG, TIFF, BMP, GIF, PDF');
      return;
    }

    setSelectedFile(file);
    setExtractedText('');
    setError(null);

    // Create preview for images
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  }, []);

  const handleFileInputChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  }, [handleFileSelect]);

  const handleDrop = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  }, [handleFileSelect]);

  const handleDragOver = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleExtract = React.useCallback(async () => {
    if (!selectedFile) {
      setError('Please select a file first');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setExtractedText('');

      const result = await extractTextFromFile(selectedFile, language);
      setExtractedText(result.text || 'No text found in the document');
      
      if (result.text) {
        toast.success('Text extracted successfully');
      } else {
        toast.warning('No text found in the document');
      }
    } catch (err: any) {
      const errorMessage = err?.message || 'Failed to extract text';
      setError(errorMessage);
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [selectedFile, language]);

  const handleCopy = React.useCallback(async () => {
    if (!extractedText) return;

    try {
      await navigator.clipboard.writeText(extractedText);
      setCopied(true);
      toast.success('Text copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      handleError(err);
    }
  }, [extractedText]);

  const handleClear = React.useCallback(() => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setExtractedText('');
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const handleCreatePdf = React.useCallback(async () => {
    if (!selectedFile) {
      setError('Please select a file first');
      return;
    }

    try {
      setPdfLoading(true);
      const pdfBlob = await createSearchablePdf(selectedFile, language);
      
      // Create download link
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${selectedFile.name.replace(/\.[^/.]+$/, '')}_searchable.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success('Searchable PDF created and downloaded successfully');
    } catch (err: any) {
      handleError(err);
    } finally {
      setPdfLoading(false);
    }
  }, [selectedFile, language]);

  // Cleanup preview URL
  React.useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  return (
    <div className="min-h-screen bg-dms-surface-secondary bg-dms-bg p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-dms-text flex items-center gap-3">
            <FileText className="h-8 w-8 text-primary" />
            OCR Tool - Extract Text from Images
          </h1>
          <p className="text-dms-text-secondary">
            Upload an image or PDF document to extract text using Optical Character Recognition
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Upload & Settings */}
          <div className="space-y-6">
            {/* Upload Card */}
            <Card>
              <CardHeader>
                <CardTitle>Upload Document</CardTitle>
                <CardDescription>
                  Supported formats: PNG, JPG, TIFF, BMP, GIF, PDF
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* File Input */}
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  className="border-2 border-dashed border-dms-border rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileInputChange}
                    className="hidden"
                  />
                  <Upload className="h-12 w-12 mx-auto mb-4 text-dms-text-disabled" />
                  <p className="text-sm text-dms-text-secondary mb-2">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-dms-text-secondary">
                    PNG, JPG, TIFF, BMP, GIF, PDF
                  </p>
                </div>

                {/* Selected File */}
                {selectedFile && (
                  <div className="flex items-center justify-between p-3 bg-dms-surface-secondary bg-dms-surface-secondary rounded-lg">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <FileText className="h-5 w-5 text-primary flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{selectedFile.name}</p>
                        <p className="text-xs text-dms-text-secondary">
                          {(selectedFile.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClear();
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}

                {/* Preview */}
                {previewUrl && (
                  <div className="border rounded-lg p-4 bg-dms-surface-secondary bg-dms-surface">
                    <p className="text-sm font-medium mb-2">Preview:</p>
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="max-h-64 mx-auto rounded border"
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Settings Card */}
            <Card>
              <CardHeader>
                <CardTitle>OCR Settings</CardTitle>
                <CardDescription>
                  Configure language and extraction options
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Language Selector */}
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Languages className="h-4 w-4" />
                    OCR Language
                  </label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="eng">English</SelectItem>
                      <SelectItem value="amh">Amharic (አማርኛ)</SelectItem>
                      <SelectItem value="eng+amh">English + Amharic</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-dms-text-secondary">
                    Select the primary language in your document for better accuracy
                  </p>
                </div>

                {/* Extract Button */}
                <Button
                  onClick={handleExtract}
                  disabled={loading || !selectedFile}
                  className="w-full"
                  size="lg"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Extracting Text...
                    </>
                  ) : (
                    <>
                      <FileText className="h-5 w-5 mr-2" />
                      Extract Text
                    </>
                  )}
                </Button>

                {/* Create Searchable PDF Button */}
                <Button
                  onClick={handleCreatePdf}
                  disabled={pdfLoading || !selectedFile}
                  className="w-full"
                  size="lg"
                  variant="outline"
                >
                  {pdfLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Creating PDF...
                    </>
                  ) : (
                    <>
                      <FileOutput className="h-5 w-5 mr-2" />
                      Create Searchable PDF
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Results */}
          <div className="space-y-6">
            <Card className="h-full">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Extracted Text</CardTitle>
                    <CardDescription>
                      The text extracted from your document
                    </CardDescription>
                  </div>
                  {extractedText && (
                    <Button
                      onClick={handleCopy}
                      size="sm"
                      variant="outline"
                      className="gap-2"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copy
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {/* Loading State */}
                {loading && (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center space-y-3">
                      <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
                      <p className="text-sm text-dms-text-secondary">
                        Extracting text from document...
                      </p>
                      <p className="text-xs text-dms-text-secondary">
                        This may take a few moments
                      </p>
                    </div>
                  </div>
                )}

                {/* Error State */}
                {error && !loading && (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center space-y-2">
                      <div className="text-red-500 text-sm font-medium">{error}</div>
                      <Button onClick={handleExtract} size="sm" variant="outline">
                        Try Again
                      </Button>
                    </div>
                  </div>
                )}

                {/* Empty State */}
                {!loading && !error && !extractedText && (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center space-y-3">
                      <ImageIcon className="h-12 w-12 mx-auto text-dms-text-disabled" />
                      <p className="text-sm text-dms-text-secondary">
                        Upload a document and click "Extract Text" to begin
                      </p>
                    </div>
                  </div>
                )}

                {/* Extracted Text */}
                {extractedText && !loading && (
                  <div className="space-y-2">
                    <div className="max-h-[600px] overflow-auto border rounded-md p-4 bg-dms-surface-secondary bg-dms-surface">
                      <pre className="text-sm whitespace-pre-wrap break-words font-mono">
                        {extractedText}
                      </pre>
                    </div>
                    <div className="flex items-center justify-between text-xs text-dms-text-secondary">
                      <span>{extractedText.length} characters</span>
                      <span>{extractedText.split(/\s+/).filter(Boolean).length} words</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
