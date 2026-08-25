import React, { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/shared/context/AuthContext";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import { Upload, Maximize2, Minimize2, X } from "lucide-react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/common/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/shared/common/ui/dialog";
import {
  SignatureAndTeeterService,
  deactivateSignature,
  deactivateTeeter,
} from "@/record-management/services/api/signatureAndTeeterService";
import {
  useSignatureListWithPresigned,
  useTeetersListWithPresigned,
} from "@/OKR/hooks/useSignatureAndTeeterWithPresigned";
import DelegationView from "@/record-management/common/DelegationView";
import SignaturePad from "react-signature-canvas";
import { toast } from "sonner";

/**
 * DirectorSignatureUpload Component
 * Allows users to upload and manage both signatures and teeters (stamps)
 * Replicates the design and functionality of the record-management signature and teeter upload
 */

/**
 * SignatureDrawingEditor Component
 * Provides a live signature drawing interface with maximize/minimize functionality
 */
const SignatureDrawingEditor: React.FC<{
  onSubmit: (dataUrl: string) => void;
  onCancel: () => void;
}> = ({ onSubmit, onCancel }) => {
  const { t } = useTranslation();
  const sigPadRef = useRef<SignaturePad>(null);
  const [maximized, setMaximized] = useState(false);

  const handleSave = () => {
    if (!sigPadRef.current?.isEmpty()) {
      onSubmit(sigPadRef?.current?.toDataURL("image/png") || "");
    } else {
      toast.error(
        t("signatureUpload.pleaseAddSignature", "Please add a signature"),
      );
    }
  };

  return (
    <>
      {/* Inline Signature Pad (Default View) */}
      {!maximized && (
        <div className="flex flex-col w-full bg-white rounded-lg shadow-sm border p-4 sm:p-6 space-y-3 transition-all">
          {/* Header with Maximize button */}
          <div className="flex justify-between items-center w-full">
            <h3 className="text-base sm:text-lg font-semibold">
              {t("signatureUpload.drawSignature", "Draw Signature")}
            </h3>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMaximized(true)}
              title={t("signatureUpload.maximize", "Maximize")}
              className="hover:bg-gray-100">
              <Maximize2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
          </div>

          {/* Signature Canvas */}
          <div className="w-full h-48 sm:h-56 md:h-64 border rounded-md overflow-hidden bg-white">
            <SignaturePad
              ref={sigPadRef}
              penColor="blue"
              canvasProps={{
                className:
                  "w-full h-full bg-white cursor-crosshair touch-none rounded-md",
              }}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap justify-center sm:justify-end gap-2 pt-2">
            <Button
              onClick={() => sigPadRef.current?.clear()}
              variant="outline"
              className="text-sm sm:text-base">
              {t("signatureUpload.clear", "Clear")}
            </Button>
            <Button
              onClick={handleSave}
              className="bg-primary hover:bg-primary-700 text-white text-sm sm:text-base">
              {t("signatureUpload.save", "Save")}
            </Button>
            <Button
              onClick={onCancel}
              className="bg-gray-500 hover:bg-gray-600 text-white text-sm sm:text-base">
              {t("signatureUpload.cancel", "Cancel")}
            </Button>
          </div>
        </div>
      )}

      {/* Maximized Modal (Full Screen View) */}
      <Dialog open={maximized} onOpenChange={setMaximized}>
        <DialogContent className="w-[95vw] h-[85vh] sm:w-[90vw] sm:h-[80vh] flex flex-col p-4 sm:p-6 rounded-lg bg-white">
          <DialogHeader className="flex justify-between items-center border-b pb-2">
            <DialogTitle className="text-lg sm:text-xl font-semibold">
              {t(
                "signatureUpload.drawSignatureFullscreen",
                "Draw Signature - Fullscreen",
              )}
            </DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMaximized(false)}
              className="hover:bg-gray-100">
              <X className="w-5 h-5" />
            </Button>
          </DialogHeader>

          {/* Responsive Canvas */}
          <div className="flex-1 flex items-center justify-center py-4">
            <div className="w-full h-full max-h-[60vh] sm:max-h-[65vh] border rounded-md overflow-hidden bg-white">
              <SignaturePad
                ref={sigPadRef}
                penColor="blue"
                canvasProps={{
                  className:
                    "w-full h-full bg-white cursor-crosshair rounded-md touch-none",
                }}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap justify-center sm:justify-end gap-2 pt-2 border-t mt-auto">
            <Button
              onClick={() => sigPadRef.current?.clear()}
              variant="outline"
              className="text-sm sm:text-base">
              {t("signatureUpload.clear", "Clear")}
            </Button>
            <Button
              onClick={handleSave}
              className="bg-primary hover:bg-primary-700 text-white text-sm sm:text-base">
              {t("signatureUpload.save", "Save")}
            </Button>
            <Button
              onClick={() => {
                setMaximized(false);
                onCancel();
              }}
              className="bg-gray-500 hover:bg-gray-600 text-white text-sm sm:text-base">
              {t("signatureUpload.cancel", "Cancel")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export const DirectorSignatureUpload: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Get employee ID from user
  const employeeId = user?.employee?.[0]?.id ?? "";
  const employeePositionId =
    user?.employee?.filter((e) => e.positions.length > 0)?.[0]?.positions?.[0]
      .employeePositionId ?? "";

  // Fetch signatures and teeters with presigned URLs
  const { data: signatureData } = useSignatureListWithPresigned(employeeId);
  const { data: teeterData } = useTeetersListWithPresigned();

  const signatureUrl = signatureData?.presignedSignatureUrl ?? null;
  const signatureId = signatureData?.signatureId ?? null;
  const teeters = teeterData?.presignedTeeters ?? [];

  // State management
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);
  const [customFileName, setCustomFileName] = useState<string>("");
  const [localSignatureUrl, setLocalSignatureUrl] = useState<string | null>(
    null,
  );
  const [showDrawingEditor, setShowDrawingEditor] = useState(false);
  const [drawnSignatureDataUrl, setDrawnSignatureDataUrl] = useState<
    string | null
  >(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check if user is delegated
  const isDelegated = user?.employee?.some((emp) =>
    emp.positions.some((pos) => pos.hasDelegated),
  );

  // Sync local signature URL with API data
  useEffect(() => {
    if (signatureUrl) {
      setLocalSignatureUrl(signatureUrl);
    }
  }, [signatureUrl]);

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadStatus("");

    // Validate file type
    if (file.type !== "image/png") {
      setUploadStatus(
        t("signatureUpload.onlyPngAllowed", "Only PNG files are allowed"),
      );
      return;
    }

    const preview = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(preview);
  };

  const getFileName = (type: "signature" | "teeter") => {
    const fallback = user?.username ?? "file";
    const namePart = customFileName.trim() || fallback;
    return `${namePart}.png`;
  };

  // Handle signature upload
  const handleUpload = async (type: "signature" | "teeter") => {
    if (!selectedFile) {
      setUploadStatus(
        t("signatureUpload.selectPngFirst", "Please select a PNG file first"),
      );
      return;
    }

    if (selectedFile.type !== "image/png") {
      setUploadStatus(
        t("signatureUpload.onlyPngAllowed", "Only PNG files are allowed"),
      );
      return;
    }

    setIsUploading(true);
    setUploadStatus(t("signatureUpload.uploading", "Uploading..."));

    try {
      if (type === "signature") {
        if (signatureUrl) {
          setUploadStatus(
            t("signatureUpload.signatureExists", "Signature already exists"),
          );
          setIsUploading(false);
          return;
        }

        await SignatureAndTeeterService.signature.uploadAndCreate(
          selectedFile,
          getFileName("signature"),
          employeeId,
        );

        queryClient.invalidateQueries({
          queryKey: ["signatureListWithPresigned"],
        });
      } else {
        await SignatureAndTeeterService.teeter.uploadAndCreate(
          selectedFile,
          getFileName("teeter"),
          employeePositionId,
        );

        queryClient.invalidateQueries({
          queryKey: ["teetersListWithPresigned"],
        });
      }

      setCustomFileName("");
      setSelectedFile(null);
      setPreviewUrl(null);
      setUploadStatus(t("signatureUpload.uploadSuccess", "Upload successful"));
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (error: any) {
      console.error("Upload failed:", error);
      setUploadStatus(t("signatureUpload.uploadFailed", "Failed to upload"));
    } finally {
      setIsUploading(false);
    }
  };

  // Handle drawn signature submission
  const handleDrawnSignatureSubmit = async (dataUrl: string) => {
    try {
      // Convert data URL to blob
      const response = await fetch(dataUrl);
      const blob = await response.blob();
      const file = new File([blob], `signature-${Date.now()}.png`, {
        type: "image/png",
      });

      if (signatureUrl) {
        setUploadStatus(
          t("signatureUpload.signatureExists", "Signature already exists"),
        );
        return;
      }

      setIsUploading(true);
      setUploadStatus(t("signatureUpload.uploading", "Uploading..."));

      await SignatureAndTeeterService.signature.uploadAndCreate(
        file,
        `signature-${Date.now()}.png`,
        employeeId,
      );

      queryClient.invalidateQueries({
        queryKey: ["signatureListWithPresigned"],
      });

      setShowDrawingEditor(false);
      setDrawnSignatureDataUrl(null);
      setUploadStatus(t("signatureUpload.uploadSuccess", "Upload successful"));
    } catch (error: any) {
      console.error("Upload failed:", error);
      setUploadStatus(t("signatureUpload.uploadFailed", "Failed to upload"));
    } finally {
      setIsUploading(false);
    }
  };

  // Handle drawing editor cancel
  const handleDrawingEditorCancel = () => {
    setShowDrawingEditor(false);
    setDrawnSignatureDataUrl(null);
  };

  // Handle signature removal
  const handleRemoveSignature = async () => {
    if (!signatureId) return;

    setIsUploading(true);
    setUploadStatus(t("signatureUpload.removing", "Removing..."));

    try {
      await deactivateSignature(signatureId);
      queryClient.invalidateQueries({
        queryKey: ["signatureListWithPresigned"],
      });
      setUploadStatus(
        t("signatureUpload.removedSuccess", "Removed successfully"),
      );
      setLocalSignatureUrl(null);
    } catch (error: any) {
      console.error("Remove failed:", error);
      setUploadStatus(t("signatureUpload.removeFailed", "Failed to remove"));
    } finally {
      setIsUploading(false);
    }
  };

  // Handle teeter removal
  const handleRemoveTeeter = async (id: string) => {
    setIsUploading(true);
    setUploadStatus(t("signatureUpload.removing", "Removing..."));

    try {
      await deactivateTeeter(id);
      queryClient.invalidateQueries({
        queryKey: ["teetersListWithPresigned"],
      });
      setUploadStatus(
        t("signatureUpload.removedSuccess", "Removed successfully"),
      );
    } catch (error: any) {
      console.error("Remove failed:", error);
      setUploadStatus(t("signatureUpload.removeFailed", "Failed to remove"));
    } finally {
      setIsUploading(false);
    }
  };

  // Render delegation notice
  if (isDelegated) {
    return <DelegationView />;
  }

  return (
    <div className="p-4 w-full max-w-screen-md mx-auto mt-3">
      <Tabs
        defaultValue="signature"
        className="w-full bg-white rounded-lg shadow-lg">
        <TabsList className="flex w-full rounded-t-lg bg-gradient-to-r from-green-400 to-green-600 text-white font-semibold hover:bg-green-500 cursor-pointer">
          <TabsTrigger
            value="signature"
            className="w-1/2 py-1 hover:bg-green-500 cursor-pointer">
            {t("signatureUpload.signature", "Signature")}
          </TabsTrigger>
          <TabsTrigger
            value="teeter"
            className="w-1/2 py-1 hover:bg-green-500 cursor-pointer">
            {t("signatureUpload.teeter", "Teeter")}
          </TabsTrigger>
        </TabsList>

        {/* Signature Tab */}
        <TabsContent value="signature" className="p-4 space-y-6">
          {localSignatureUrl ? (
            <div className="space-y-3">
              <p className="text-sm text-gray-600">
                {t("signatureUpload.uploadSignature", "Uploaded Signature")}
              </p>
              <div className="w-full max-w-xs mx-auto border border-gray-200 rounded-lg p-4">
                <img
                  src={localSignatureUrl}
                  alt="Uploaded signature"
                  className="max-h-32 w-full object-contain"
                />
              </div>
              <Button
                onClick={handleRemoveSignature}
                disabled={isUploading}
                className="bg-red-600 text-white hover:bg-red-700 w-full">
                {isUploading
                  ? t("signatureUpload.removing", "Removing...")
                  : t("signatureUpload.remove", "Remove")}
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Option 1: Upload File */}
              <div className="border-2 border-dashed border-green-300 rounded-lg p-6 text-center space-y-4">
                <h4 className="font-semibold text-gray-700">
                  {t(
                    "signatureUpload.uploadOption",
                    "Option 1: Upload Signature File",
                  )}
                </h4>
                <Input
                  type="text"
                  placeholder={t(
                    "signatureUpload.enterFileName",
                    "Enter signature name (optional)",
                  )}
                  value={customFileName}
                  onChange={(e) => setCustomFileName(e.target.value)}
                  className="w-full"
                />

                <Input
                  type="file"
                  accept="image/png"
                  onChange={handleFileChange}
                  ref={fileInputRef}
                  className="w-full"
                />

                {previewUrl && (
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">
                      {t("signatureUpload.preview", "Preview")}:
                    </p>
                    <div className="w-full max-w-xs mx-auto border border-gray-200 rounded-lg p-4">
                      <img
                        src={previewUrl}
                        alt="Signature Preview"
                        className="max-h-32 w-full object-contain"
                      />
                    </div>
                  </div>
                )}

                <Button
                  onClick={() => handleUpload("signature")}
                  disabled={!selectedFile || isUploading}
                  className="bg-primary text-white disabled:bg-primary-300 w-full hover:bg-primary-700">
                  <Upload className="h-4 w-4 mr-2" />
                  {isUploading
                    ? t("signatureUpload.uploading", "Uploading...")
                    : t("signatureUpload.upload", "Upload Signature")}
                </Button>
              </div>

              {/* Option 2: Draw Signature */}
              <div className="border-2 border-dashed border-blue-300 rounded-lg p-6 text-center space-y-4">
                <h4 className="font-semibold text-gray-700">
                  {t("signatureUpload.drawOption", "Option 2: Draw Signature")}
                </h4>
                <p className="text-sm text-gray-600">
                  {t(
                    "signatureUpload.drawDescription",
                    "Draw your signature directly on the canvas",
                  )}
                </p>
                <Button
                  onClick={() => setShowDrawingEditor(true)}
                  className="bg-blue-600 text-white hover:bg-blue-700 w-full">
                  {t("signatureUpload.drawSignature", "Draw Signature")}
                </Button>
              </div>

              {/* Drawing Editor Modal */}
              {showDrawingEditor && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                    <SignatureDrawingEditor
                      onSubmit={handleDrawnSignatureSubmit}
                      onCancel={handleDrawingEditorCancel}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </TabsContent>

        {/* Teeter Tab */}
        <TabsContent value="teeter" className="p-4 space-y-6">
          {teeters.length > 0 && (
            <div className="space-y-6">
              {teeters.map(({ id, url }) => (
                <div key={id} className="space-y-3">
                  <p className="text-sm text-gray-600">
                    {t("signatureUpload.uploadTeeter", "Uploaded Teeter")}
                  </p>
                  <div className="w-full max-w-xs mx-auto border border-gray-200 rounded-lg p-4">
                    <img
                      src={url}
                      alt="Uploaded teeter"
                      className="max-h-32 w-full object-contain"
                    />
                  </div>
                  <Button
                    onClick={() => handleRemoveTeeter(id)}
                    disabled={isUploading}
                    className="bg-red-600 text-white hover:bg-red-700 w-full">
                    {isUploading
                      ? t("signatureUpload.removing", "Removing...")
                      : t("signatureUpload.remove", "Remove")}
                  </Button>
                </div>
              ))}
            </div>
          )}

          <div className="border-2 border-dashed border-green-300 rounded-lg p-6 text-center space-y-4">
            <Input
              type="text"
              placeholder={t(
                "signatureUpload.enterFileName",
                "Enter teeter name (optional)",
              )}
              value={customFileName}
              onChange={(e) => setCustomFileName(e.target.value)}
              className="w-full"
            />

            <Input
              type="file"
              accept="image/png"
              onChange={handleFileChange}
              ref={fileInputRef}
              className="w-full"
            />

            {previewUrl && (
              <div className="space-y-2">
                <p className="text-sm text-gray-600">
                  {t("signatureUpload.preview", "Preview")}:
                </p>
                <div className="w-full max-w-xs mx-auto border border-gray-200 rounded-lg p-4">
                  <img
                    src={previewUrl}
                    alt="Teeter Preview"
                    className="max-h-32 w-full object-contain"
                  />
                </div>
              </div>
            )}

            <Button
              onClick={() => handleUpload("teeter")}
              disabled={!selectedFile || isUploading}
              className="bg-primary text-white disabled:bg-primary-300 w-full hover:bg-primary-700">
              <Upload className="h-4 w-4 mr-2" />
              {isUploading
                ? t("signatureUpload.uploading", "Uploading...")
                : t("signatureUpload.upload", "Upload Teeter")}
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {/* Upload Status */}
      {uploadStatus && (
        <p
          className={`mt-4 text-center font-semibold ${
            uploadStatus.includes("failed") || uploadStatus.includes("Only PNG")
              ? "text-red-600"
              : "text-primary-700"
          }`}>
          {uploadStatus}
        </p>
      )}
    </div>
  );
};

export default DirectorSignatureUpload;
