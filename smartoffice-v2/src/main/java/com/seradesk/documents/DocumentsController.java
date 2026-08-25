package com.seradesk.documents;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v2/documents")
public class DocumentsController {

    private final FolderService folderService;
    private final DocumentVersionService versionService;
    private final DocumentStorageLimitService quotaService;
    private final OnlyOfficeService onlyOfficeService;
    private final DocumentConversionService conversionService;

    public DocumentsController(
            FolderService folderService,
            DocumentVersionService versionService,
            DocumentStorageLimitService quotaService,
            OnlyOfficeService onlyOfficeService,
            DocumentConversionService conversionService) {
        this.folderService = folderService;
        this.versionService = versionService;
        this.quotaService = quotaService;
        this.onlyOfficeService = onlyOfficeService;
        this.conversionService = conversionService;
    }

    public record GenerateUploadUrlRequest(String fileName, String mimeType, long fileSize, String folderId) {}
    public record CreateFolderRequest(String folderName, String parentFolderId) {}
    public record AddVersionRequest(String documentId, String objectKey, long fileSize, String commitMsg) {}
    public record OnlyOfficeCoEditRequest(String documentId, String documentName, String fileType) {}
    public record ConvertPdfRequest(String inputObjectKey, String targetFormat) {}

    @PostMapping("/presigned-upload")
    public ResponseEntity<?> generatePresignedUploadUrl(
            @RequestBody GenerateUploadUrlRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId,
            @RequestHeader(value = "x-user-id", defaultValue = "user-123") String userId) {

        if (!quotaService.canUpload(userId, request.fileSize())) {
            return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE)
                    .body(Map.of("message", "Storage quota limit exceeded for user " + userId));
        }

        String objectKey = tenantId + "/" + UUID.randomUUID() + "-" + request.fileName();
        String presignedUrl = "http://localhost:9000/seradesk-dms/" + objectKey + "?X-Amz-Algorithm=AWS4-HMAC-SHA256";

        quotaService.incrementUsage(userId, request.fileSize());

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Direct S3 presigned upload URL generated under quota limits",
                "objectKey", objectKey,
                "folderId", request.folderId() != null ? request.folderId() : "ROOT",
                "presignedUploadUrl", presignedUrl,
                "expiresAt", Instant.now().plusSeconds(900).toString()
        ));
    }

    @PostMapping("/onlyoffice/coedit-session")
    public ResponseEntity<?> createCoEditingSession(
            @RequestBody OnlyOfficeCoEditRequest request,
            @RequestHeader(value = "x-user-id", defaultValue = "user-123") String userId) {

        Map<String, Object> config = onlyOfficeService.createCoEditingSession(request.documentId(), request.documentName(), request.fileType(), userId);
        return ResponseEntity.ok(Map.of("success", true, "message", "OnlyOffice live co-editing session created", "config", config));
    }

    @PostMapping("/convert-pdf")
    public ResponseEntity<?> convertToPdf(@RequestBody ConvertPdfRequest request) {
        Map<String, Object> job = conversionService.convertToPdf(request.inputObjectKey(), request.targetFormat());
        return ResponseEntity.ok(Map.of("success", true, "message", "Document PDF conversion job completed", "conversionJob", job));
    }

    @PostMapping("/folders")
    public ResponseEntity<?> createFolder(
            @RequestBody CreateFolderRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId,
            @RequestHeader(value = "x-user-id", defaultValue = "user-123") String userId) {

        Map<String, Object> folder = folderService.createFolder(request.folderName(), request.parentFolderId(), tenantId, userId);
        return ResponseEntity.ok(Map.of("success", true, "message", "DMS folder created", "folder", folder));
    }

    @GetMapping("/folders")
    public ResponseEntity<?> listFolders(
            @RequestParam(required = false) String parentFolderId,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {

        List<Map<String, Object>> contents = folderService.listFolderContents(parentFolderId, tenantId);
        return ResponseEntity.ok(Map.of("parentFolderId", parentFolderId != null ? parentFolderId : "ROOT", "folders", contents));
    }

    @PostMapping("/versions")
    public ResponseEntity<?> addVersion(
            @RequestBody AddVersionRequest request,
            @RequestHeader(value = "x-user-id", defaultValue = "user-123") String userId) {

        Map<String, Object> version = versionService.addVersion(request.documentId(), request.objectKey(), request.fileSize(), userId, request.commitMsg());
        return ResponseEntity.ok(Map.of("success", true, "message", "New document version revision committed", "version", version));
    }

    @GetMapping("/documents/{documentId}/versions")
    public ResponseEntity<?> getVersionHistory(
            @PathVariable String documentId,
            @RequestHeader(value = "x-user-id", defaultValue = "user-123") String userId) {

        versionService.logReadHistory(documentId, userId);
        List<Map<String, Object>> versions = versionService.getVersionHistory(documentId);
        return ResponseEntity.ok(Map.of("documentId", documentId, "versions", versions));
    }
}
