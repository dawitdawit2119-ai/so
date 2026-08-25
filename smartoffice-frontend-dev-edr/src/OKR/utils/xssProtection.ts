import DOMPurify from "dompurify";

/**
 * Sanitize user input to prevent XSS attacks
 * Removes all HTML tags and dangerous content
 * @param input - User input to sanitize
 * @returns Sanitized string safe for display
 */
export const sanitizeInput = (input: string | null | undefined): string => {
  if (!input) return "";
  return DOMPurify.sanitize(input, { ALLOWED_TAGS: [] });
};

/**
 * Validate presigned URL to ensure it's safe
 * Only allows https protocol and whitelisted domains
 * @param url - URL to validate
 * @returns true if URL is valid and safe, false otherwise
 */
export const validatePresignedUrl = (url: string | null | undefined): boolean => {
  if (!url) return false;

  try {
    const urlObj = new URL(url);

    // Only allow https protocol
    if (urlObj.protocol !== "https:") {
      console.warn("Invalid URL protocol:", urlObj.protocol);
      return false;
    }

    // Whitelist allowed domains for presigned URLs
    const allowedDomains = [
      "s3.amazonaws.com",
      "amazonaws.com",
      "cloudfront.net",
      // Add your specific presigned URL domains here
    ];

    const isAllowed = allowedDomains.some((domain) =>
      urlObj.hostname.includes(domain)
    );

    if (!isAllowed) {
      console.warn("URL domain not whitelisted:", urlObj.hostname);
    }

    return isAllowed;
  } catch (error) {
    console.warn("Invalid URL format:", error);
    return false;
  }
};

/**
 * Sanitize file name to prevent XSS and path traversal attacks
 * @param fileName - File name to sanitize
 * @returns Sanitized file name
 */
export const sanitizeFileName = (fileName: string | null | undefined): string => {
  if (!fileName) return "file";

  // Remove any path separators and dangerous characters
  let sanitized = fileName
    .replace(/\.\./g, "") // Remove parent directory references
    .replace(/[\/\\]/g, "") // Remove path separators
    .replace(/[<>:"|?*]/g, "") // Remove invalid filename characters
    .trim();

  // Sanitize any remaining HTML/script content
  sanitized = DOMPurify.sanitize(sanitized, { ALLOWED_TAGS: [] });

  // Ensure we have a valid filename
  if (!sanitized || sanitized.length === 0) {
    sanitized = "file";
  }

  return sanitized;
};

/**
 * Sanitize API response data to prevent XSS injection
 * @param data - API response data
 * @returns Sanitized data
 */
export const sanitizeApiResponse = (data: any): any => {
  if (!data) return data;

  if (typeof data === "string") {
    return sanitizeInput(data);
  }

  if (Array.isArray(data)) {
    return data.map((item) => sanitizeApiResponse(item));
  }

  if (typeof data === "object") {
    const sanitized: any = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        const value = data[key];
        if (typeof value === "string") {
          sanitized[key] = sanitizeInput(value);
        } else if (typeof value === "object") {
          sanitized[key] = sanitizeApiResponse(value);
        } else {
          sanitized[key] = value;
        }
      }
    }
    return sanitized;
  }

  return data;
};

/**
 * Validate file type to ensure it's a PNG image
 * @param file - File to validate
 * @returns true if file is a valid PNG, false otherwise
 */
export const validatePngFile = (file: File | null | undefined): boolean => {
  if (!file) return false;

  // Check MIME type
  if (file.type !== "image/png") {
    console.warn("Invalid file type:", file.type);
    return false;
  }

  // Check file extension
  const fileName = file.name.toLowerCase();
  if (!fileName.endsWith(".png")) {
    console.warn("Invalid file extension:", fileName);
    return false;
  }

  return true;
};

/**
 * Validate file size
 * @param file - File to validate
 * @param maxSizeInMB - Maximum file size in MB (default 5MB)
 * @returns true if file size is valid, false otherwise
 */
export const validateFileSize = (
  file: File | null | undefined,
  maxSizeInMB: number = 5
): boolean => {
  if (!file) return false;

  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
  if (file.size > maxSizeInBytes) {
    console.warn(
      `File size ${file.size} exceeds maximum ${maxSizeInBytes} bytes`
    );
    return false;
  }

  return true;
};

/**
 * Validate file to ensure it's a safe PNG image
 * @param file - File to validate
 * @param maxSizeInMB - Maximum file size in MB (default 5MB)
 * @returns Object with validation result and error message if invalid
 */
export const validateSignatureFile = (
  file: File | null | undefined,
  maxSizeInMB: number = 5
): { valid: boolean; error?: string } => {
  if (!file) {
    return { valid: false, error: "No file selected" };
  }

  if (!validatePngFile(file)) {
    return { valid: false, error: "Only PNG files are allowed" };
  }

  if (!validateFileSize(file, maxSizeInMB)) {
    return {
      valid: false,
      error: `File size exceeds maximum limit (${maxSizeInMB}MB)`,
    };
  }

  return { valid: true };
};
