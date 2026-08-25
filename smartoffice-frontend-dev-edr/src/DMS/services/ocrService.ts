import axios from 'axios';
import Cookies from 'js-cookie';

const OCR_BASE_URL = `${import.meta.env.VITE_DMS_API_URL}/api/ocr`;

export interface OcrResult {
  text: string;
  confidence?: number;
  language?: string;
}

export interface OcrError {
  message: string;
  statusCode?: number;
}

/**
 * Extract text from an image or PDF file using OCR
 * @param file - The file to extract text from
 * @param language - OCR language (default: 'eng' for English, 'amh' for Amharic, 'eng+amh' for both)
 * @param token - Authorization bearer token (optional, will use cookie if not provided)
 * @returns Extracted text and metadata
 */
export async function extractTextFromFile(
  file: File,
  language: string = 'eng',
  token?: string,
): Promise<OcrResult> {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const headers: Record<string, string> = {
      'accept': 'application/json',
    };

    // Get token from parameter or cookies
    const authToken = token || Cookies.get('auth-token');
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    const response = await axios.post<OcrResult>(
      `${OCR_BASE_URL}/extract?language=${language}`,
      formData,
      {
        headers,
        timeout: 60000, // 60 second timeout for OCR processing
      },
    );

    return response.data;
  } catch (error: any) {
    const errorMessage = error?.response?.data?.message || error?.message || 'OCR extraction failed';
    throw new Error(errorMessage);
  }
}

/**
 * Check if a file type is supported for OCR
 * @param file - The file to check
 * @returns true if the file type is supported
 */
export function isOcrSupported(file: File): boolean {
  const supportedTypes = [
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/tiff',
    'image/bmp',
    'image/gif',
    'application/pdf',
  ];

  return supportedTypes.includes(file.type.toLowerCase());
}

/**
 * Get the file extension from a filename
 */
export function getFileExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() || '';
}

/**
 * Check if a filename has an OCR-supported extension
 */
export function hasOcrSupportedExtension(filename: string): boolean {
  const supportedExtensions = ['png', 'jpg', 'jpeg', 'tiff', 'tif', 'bmp', 'gif', 'pdf'];
  const ext = getFileExtension(filename);
  return supportedExtensions.includes(ext);
}

/**
 * Convert an image to a searchable PDF using OCR
 * @param file - The image file to convert
 * @param language - OCR language (default: 'eng' for English, 'amh' for Amharic, 'eng+amh' for both)
 * @param token - Authorization bearer token (optional, will use cookie if not provided)
 * @returns Blob containing the searchable PDF
 */
export async function createSearchablePdf(
  file: File,
  language: string = 'eng',
  token?: string,
): Promise<Blob> {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const headers: Record<string, string> = {
      'accept': '*/*',
    };

    // Get token from parameter or cookies
    const authToken = token || Cookies.get('auth-token');
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    const response = await axios.post<Blob>(
      `${OCR_BASE_URL}/searchable-pdf?language=${language}`,
      formData,
      {
        headers,
        timeout: 60000, // 60 second timeout for OCR processing
        responseType: 'blob', // Important: get the response as a blob for PDF
      },
    );

    return response.data;
  } catch (error: any) {
    const errorMessage = error?.response?.data?.message || error?.message || 'PDF creation failed';
    throw new Error(errorMessage);
  }
}
