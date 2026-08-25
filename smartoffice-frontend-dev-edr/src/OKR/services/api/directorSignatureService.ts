import {
  updateStatus,
  UploadContext,
  uploadFile,
  uploadMeta,
} from "@/shared/services/fileService";
import recordAxiosInstance from "@/shared/services/recordAxiosInstance";
import Cookies from "js-cookie";

/**
 * Director Signature DTOs
 */
export interface DirectorSignatureDto {
  id?: string;
  directorId: string;
  fileInfo: {
    fileName: string;
    originalname: string;
    contentType: string;
    size: number;
  };
  name: {
    am: string;
    en: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface DirectorSignatureResponse {
  id: string;
  directorId: string;
  presignedUrl: string;
  fileName: string;
  isCurrent: boolean;
  createdAt: string;
}

export interface DirectorSignatureUploadMeta {
  id: string;
  presigned: string;
  directorId: string;
}

/**
 * Get headers with unit and position context
 */
const withHeaders = () => {
  const unitId = Cookies.get("unit-id");
  const projectId = Cookies.get("current-project-id");
  const headers: Record<string, string> = {};

  if (unitId) headers["unit-id"] = unitId;
  if (projectId) headers["x-current-project-id"] = projectId;

  return headers;
};

/**
 * Upload context for director signatures
 * Uses the same pattern as record-management signature service
 */
const signatureContext: UploadContext<DirectorSignatureDto> = {
  endpoint: "/signatures",
  buildBody: (file, fileName, directorId) => ({
    fileInfo: {
      fileName,
      originalname: fileName,
      contentType: file.type || "application/octet-stream",
      size: file.size,
    },
    name: { am: fileName, en: fileName },
    directorId,
  }),
};

/**
 * Director Signature Service
 * Handles all API operations for director signature management
 * Uses the same endpoints as record-management signature service
 */
export const DirectorSignatureService = {
  /**
 * Upload metadata creation
 * Creates metadata for a signature file and returns presigned URL
 */
  uploadMeta: (file: File, fileName: string, directorId: string) =>
    uploadMeta(signatureContext, file, fileName, directorId, recordAxiosInstance),

  /**
   * Update signature status (activate/deactivate)
   */
  updateStatus: (fileId: string, directorId: string, isActive: boolean) =>
    updateStatus("/signatures", fileId, directorId, isActive, recordAxiosInstance),

  /**
   * Fetch current signature with presigned URL
   */
  getDirectorSignature: async (
    directorId: string
  ): Promise<DirectorSignatureResponse | null> => {
    try {
      const { data } = await recordAxiosInstance.get(`/signatures/list/${directorId}`, {
        headers: withHeaders(),
      });
      // Return the first active signature if available
      if (data?.data && data.data.length > 0) {
        const activeSignature = data.data.find((sig: any) => sig.isCurrent);
        return activeSignature || data.data[0];
      }
      return null;
    } catch (error: any) {
      if (error?.response?.status === 404) {
        return null;
      }
      throw error;
    }
  },

  /**
   * Fetch signature presigned URL
   */
  fetchSignaturePresigned: async (
    id: string
  ): Promise<{ presigned: string }> => {
    try {
      const { data } = await recordAxiosInstance.get(`/signatures/${id}`, {
        headers: withHeaders(),
      });
      return data;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || "Failed to fetch signature preview";
      throw new Error(message);
    }
  },

  /**
   * Deactivate signature
   */
  deactivateSignature: async (id: string) => {
    await recordAxiosInstance.put(
      `/signatures/change-status/${id}`,
      {
        isCurrent: false,
      },
      {
        headers: withHeaders(),
      }
    );
  },

  /**
   * Upload file to presigned URL
   */
  uploadFile,
};
