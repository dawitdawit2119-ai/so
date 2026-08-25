package com.seradesk.documents.domain;

import com.seradesk.core.error.ConflictException;
import com.seradesk.core.error.InvalidRequestException;

import java.time.Instant;
import java.util.UUID;

/** One immutable revision of a document's bytes; PENDING until storage confirms. */
public class DocumentVersion {

    public static final String STATUS_PENDING_UPLOAD = "PENDING_UPLOAD";
    public static final String STATUS_UPLOADED = "UPLOADED";

    public static final long MAX_SIZE_BYTES = 75L * 1024 * 1024;

    private final String id;
    private final String tenantId;
    private final String documentId;
    private final int versionNumber;
    private final String contentType;
    private final long sizeBytes;
    private final String storageKey;
    private String status;
    private final String createdByActorId;
    private final Instant createdAt;
    private Instant updatedAt;

    public static DocumentVersion request(String tenantId, String documentId, int versionNumber,
                                          String fileName, String contentType, long sizeBytes,
                                          String createdByActorId) {
        if (sizeBytes <= 0 || sizeBytes > MAX_SIZE_BYTES) {
            throw new InvalidRequestException("file_size_invalid",
                    "File size must be between 1 byte and " + (MAX_SIZE_BYTES / (1024 * 1024)) + " MB");
        }
        String id = UUID.randomUUID().toString();
        String storageKey = tenantId + "/documents/" + documentId + "/v" + versionNumber + "/"
                + sanitize(fileName);
        return new DocumentVersion(id, tenantId, documentId, versionNumber, contentType, sizeBytes,
                storageKey, STATUS_PENDING_UPLOAD, createdByActorId, Instant.now(), Instant.now());
    }

    public DocumentVersion(String id, String tenantId, String documentId, int versionNumber,
                           String contentType, long sizeBytes, String storageKey, String status,
                           String createdByActorId, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.documentId = documentId;
        this.versionNumber = versionNumber;
        this.contentType = contentType;
        this.sizeBytes = sizeBytes;
        this.storageKey = storageKey;
        this.status = status;
        this.createdByActorId = createdByActorId;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public void confirmUploaded() {
        if (STATUS_UPLOADED.equals(status)) {
            throw new ConflictException("version_already_uploaded", "Version is already confirmed");
        }
        this.status = STATUS_UPLOADED;
        this.updatedAt = Instant.now();
    }

    public boolean isUploaded() {
        return STATUS_UPLOADED.equals(status);
    }

    private static String sanitize(String fileName) {
        return fileName == null ? "file" : fileName.replaceAll("[^\\p{L}\\p{N}._-]", "_");
    }

    public String id() {
        return id;
    }

    public String tenantId() {
        return tenantId;
    }

    public String documentId() {
        return documentId;
    }

    public int versionNumber() {
        return versionNumber;
    }

    public String contentType() {
        return contentType;
    }

    public long sizeBytes() {
        return sizeBytes;
    }

    public String storageKey() {
        return storageKey;
    }

    public String status() {
        return status;
    }

    public String createdByActorId() {
        return createdByActorId;
    }

    public Instant createdAt() {
        return createdAt;
    }

    public Instant updatedAt() {
        return updatedAt;
    }
}
