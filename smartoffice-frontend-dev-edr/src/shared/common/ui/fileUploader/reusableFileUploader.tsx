"use client";
import { FileUploader } from "./fileUpload";
import { useEffect, useRef } from "react";

export interface FileInfo {
  fileName: string;
  contentType: string;
  originalname: string;
}

export interface Name {
  am: string;
  en: string;
}

export interface UploadRequestBody {
  fileInfo: FileInfo;
  name: Name;
  recordContentId: string;
}

export interface UploadResponse {
  uploadUrl: string;
  attachmentId: string;
}

export function ReusableFileUploader({
  setFiles,
  files,
  canUploadIndividual = false,
  isLoading,
  uploadIndividualFun,
}: {
  setFiles?: (files: File[]) => void;
  files: File[];
  isLoading: boolean;
  canUploadIndividual?: boolean;
  uploadIndividualFun?: () => void;
}) {
  const lastFiles = useRef<File[]>([]); // Now properly defined
  useEffect(() => {
    lastFiles.current = files;
  }, [files]);

  const handleFileChange = (newFiles: File[]) => {
    if (setFiles) {
      // Only update if files actually changed
      if (
        newFiles.length !== lastFiles.current.length ||
        newFiles.some((f, i) => f !== lastFiles.current[i])
      ) {
        setFiles(newFiles);
      }
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <FileUploader
        maxFileCount={30}
        value={files}
        onValueChange={handleFileChange}
        disabled={isLoading}
        canUploadIndividual={canUploadIndividual}
        uploadIndividualFun={uploadIndividualFun}
      />
      {isLoading && <p className="text-muted-foreground">Uploading...</p>}
    </div>
  );
}
