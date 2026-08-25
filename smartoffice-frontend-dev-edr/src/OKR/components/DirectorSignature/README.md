# Director Signature Upload Feature

## Overview

The Director Signature Upload feature enables directors to upload, manage, and use their digital signatures within the OKR module. Signatures are stored securely and can be included in OKR reports for authentication purposes.

## Architecture

### Components

- **DirectorSignatureUpload.tsx** - Main component for signature management
  - File upload interface with PNG validation
  - Signature preview and display
  - Remove/replace functionality
  - Delegation and access control checks
  - Bilingual UI support (Amharic and English)

### Services

- **directorSignatureService.ts** - API integration layer
  - Upload metadata creation
  - File upload to presigned URLs
  - Signature status management
  - Signature retrieval with presigned URLs

### Hooks

- **useDirectorSignature.ts** - React Query hooks for state management
  - `useDirectorSignature()` - Query for fetching current signature
  - `useDirectorSignatureMutations()` - Mutations for upload and delete operations

### Utilities

- **xssProtection.ts** - XSS protection and input sanitization
  - `sanitizeInput()` - Remove HTML tags and dangerous content
  - `sanitizeFileName()` - Sanitize file names for safe storage
  - `validatePresignedUrl()` - Validate presigned URLs (https only)
  - `validateSignatureFile()` - Comprehensive file validation

## Features

### 1. File Upload
- PNG file format validation
- File size validation (max 5MB)
- Presigned URL handling for secure uploads
- Custom file name support with sanitization

### 2. Signature Display
- Preview uploaded signatures
- Maintain aspect ratio
- Bordered container for clarity
- Presigned URL validation before display

### 3. Signature Management
- View current signature
- Replace existing signature
- Remove signature with confirmation dialog
- Single active signature per director

### 4. Security
- XSS protection with DOMPurify
- Input sanitization for all user inputs
- Presigned URL validation (https only)
- File type and size validation
- Access control (DIRECTOR position type only)
- Delegation prevention

### 5. Bilingual Support
- Amharic and English UI
- Translation keys for all labels and messages
- Dynamic language switching

### 6. Error Handling
- User-friendly error messages
- Retry capability for failed uploads
- Proper error state management
- Toast notifications for feedback

## Usage

### Basic Implementation

```tsx
import DirectorSignatureUpload from "@/OKR/components/DirectorSignature/DirectorSignatureUpload";

export function SignatureSettingsPage() {
  return <DirectorSignatureUpload />;
}
```

### Routing

The signature settings page is available at:
```
/objective-management/signature-settings
```

### Menu Integration

The signature settings option is available in the OKR sidebar menu for DIRECTOR position type users.

## API Integration

### Endpoints

```
POST   /director-signatures                    # Create upload metadata
PUT    /director-signatures/:id/status         # Update signature status
GET    /director-signatures/:directorId        # Get current signature
PUT    /director-signatures/:id/deactivate     # Deactivate signature
```

### Request/Response Examples

**Upload Metadata**
```typescript
POST /director-signatures
{
  "fileInfo": {
    "fileName": "signature.png",
    "originalname": "signature.png",
    "contentType": "image/png",
    "size": 12345
  },
  "name": {
    "am": "ፊርማ",
    "en": "Signature"
  },
  "directorId": "director-uuid"
}

Response:
{
  "id": "file-uuid",
  "presigned": "https://s3.amazonaws.com/...",
  "directorId": "director-uuid"
}
```

**Get Current Signature**
```typescript
GET /director-signatures/director-uuid

Response:
{
  "id": "file-uuid",
  "directorId": "director-uuid",
  "presignedUrl": "https://s3.amazonaws.com/...",
  "fileName": "signature.png",
  "isCurrent": true,
  "createdAt": "2024-01-15T10:30:00Z"
}
```

## XSS Protection

### Input Sanitization

All user inputs are sanitized using DOMPurify:
- File names are sanitized before display and storage
- Custom names are validated and cleaned
- Error messages are sanitized before display

### URL Validation

Presigned URLs are validated before use:
- Only HTTPS protocol is allowed
- Domains are whitelisted (S3, CloudFront, etc.)
- Invalid URLs are rejected

### File Validation

Files are validated on both client and server:
- PNG format only
- Maximum 5MB size
- File extension and MIME type checking

## Testing

### Unit Tests

Located in `xssProtection.test.ts`:
- Sanitization of XSS payloads
- File name sanitization
- URL validation
- File type and size validation

Located in `DirectorSignatureUpload.test.tsx`:
- Component rendering
- Access control
- Delegation handling
- File upload validation

### Running Tests

```bash
npm run test
```

## Translation Keys

All UI text uses translation keys for bilingual support:

```json
{
  "directorSignature": {
    "title": "Signature Settings",
    "uploadSignature": "Upload Your Signature",
    "currentSignature": "Current Signature",
    "upload": "Upload Signature",
    "remove": "Remove Signature",
    "uploading": "Uploading signature...",
    "uploadSuccess": "Signature uploaded successfully",
    "uploadFailed": "Failed to upload signature",
    "removing": "Removing signature...",
    "removedSuccess": "Signature removed successfully",
    "removeFailed": "Failed to remove signature",
    "onlyPngAllowed": "Only PNG files are allowed",
    "fileTooLarge": "File size exceeds maximum limit (5MB)",
    "delegationNotice": "Signature management is not available during delegation",
    "unauthorized": "You don't have permission to access this page"
  }
}
```

## Security Considerations

### XSS Protection
- All user inputs are sanitized with DOMPurify
- React JSX escaping is used for all text content
- No use of `dangerouslySetInnerHTML` for user content
- Presigned URLs are validated before rendering

### File Security
- PNG format validation
- File size limits (5MB)
- Secure presigned URL handling
- File integrity verification

### Access Control
- DIRECTOR position type only
- Delegation prevention
- User authentication required
- Director ID verification

### Data Isolation
- Each director can only manage their own signature
- Query keys scoped by director ID
- API enforces director ownership

## Performance

### Caching
- React Query caches signature data
- 5-minute stale time for signature queries
- Automatic cache invalidation on mutations

### Optimization
- Lazy loading of signature preview
- Presigned URLs for efficient file serving
- Minimal re-renders with proper memoization

## Error Handling

### Upload Errors
- Invalid file type → "Only PNG files are allowed"
- File too large → "File size exceeds maximum limit (5MB)"
- Network error → "Failed to upload signature"
- Metadata creation failed → "Failed to prepare upload"

### Deletion Errors
- Network error → "Failed to remove signature"
- Signature not found → "Signature not found"

### Access Errors
- Non-director user → "You don't have permission to access this page"
- Delegated user → "Signature management is not available during delegation"

## Future Enhancements

1. **Signature Versioning** - Track signature history
2. **Signature Validation** - Implement signature verification
3. **Batch Operations** - Upload signatures for multiple directors
4. **Signature Templates** - Provide signature templates
5. **Audit Logging** - Log all signature operations
6. **Digital Certificates** - Integrate with digital certificate systems

## Troubleshooting

### Signature not displaying
- Check presigned URL validity
- Verify HTTPS protocol
- Check domain whitelist

### Upload fails
- Verify file is PNG format
- Check file size (max 5MB)
- Ensure director ID is valid
- Check network connectivity

### Access denied
- Verify user has DIRECTOR position type
- Check for active delegation
- Verify authentication token

## Support

For issues or questions, please refer to:
- XSS_SECURITY_GUIDANCE.md - Security implementation details
- design.md - Architecture and design patterns
- requirements.md - Feature requirements
