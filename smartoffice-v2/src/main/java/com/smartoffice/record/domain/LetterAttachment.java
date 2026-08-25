package com.smartoffice.record.domain;

import com.smartoffice.kernel.error.ConflictException;
import com.smartoffice.kernel.error.InvalidRequestException;

import java.time.Instant;
import java.util.UUID;

/**
 * A file attached to a letter. The bytes live in object storage; this
 * aggregate tracks intent and confirmation: a row starts PENDING_UPLOAD when
 * the presigned URL is issued and becomes UPLOADED only after the store
 * confirms the object exists — no phantom attachments.
 */
public class LetterAttachment {

    public static final String STATUS_PENDING_UPLOAD = "PENDING_UPLOAD";
    public static final String STATUS_UPLOADED = "UPLOADED";

    /** Per-file cap; large media belongs in the DMS context, not on letters. */
    public static final long MAX_SIZE_BYTES = 25L * 1024 * 1024;

    private final String id;
    private final String tenantId;
    private final String letterId;
    private final String fileName;
    private final String contentType;
    private final long sizeBytes;
    private final String storageKey;
    private String status;
    private final String uploadedByActorId;
    private final Instant createdAt;
    private Instant updatedAt;

    public static LetterAttachment request(String tenantId, String letterId, String fileName,
                                           String contentType, long sizeBytes, String uploadedByActorId) {
        if (fileName == null || fileName.isBlank()) {
            throw new InvalidRequestException("file_name_required", "A file name is required");
        }
        if (sizeBytes <= 0) {
            throw new InvalidRequestException("file_size_required", "A positive file size is required");
        }
        if (sizeBytes > MAX_SIZE_BYTES) {
            throw new InvalidRequestException("file_size_exceeded",
                    "Max attachment size is " + (MAX_SIZE_BYTES / (1024 * 1024)) + " MB");
        }
        String id = UUID.randomUUID().toString();
        String storageKey = tenantId + "/letters/" + letterId + "/" + id + "/" + sanitize(fileName);
        return new LetterAttachment(id, tenantId, letterId, fileName, contentType, sizeBytes,
                storageKey, STATUS_PENDING_UPLOAD, uploadedByActorId, Instant.now(), Instant.now());
    }

    public LetterAttachment(String id, String tenantId, String letterId, String fileName, String contentType,
                            long sizeBytes, String storageKey, String status, String uploadedByActorId,
                            Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.letterId = letterId;
        this.fileName = fileName;
        this.contentType = contentType;
        this.sizeBytes = sizeBytes;
        this.storageKey = storageKey;
        this.status = status;
        this.uploadedByActorId = uploadedByActorId;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public void confirmUploaded() {
        if (STATUS_UPLOADED.equals(status)) {
            throw new ConflictException("attachment_already_uploaded", "Attachment is already confirmed");
        }
        this.status = STATUS_UPLOADED;
        this.updatedAt = Instant.now();
    }

    public boolean isUploaded() {
        return STATUS_UPLOADED.equals(status);
    }

    private static String sanitize(String fileName) {
        return fileName.replaceAll("[^\\p{L}\\p{N}._-]", "_");
    }

    public String id() {
        return id;
    }

    public String tenantId() {
        return tenantId;
    }

    public String letterId() {
        return letterId;
    }

    public String fileName() {
        return fileName;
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

    public String uploadedByActorId() {
        return uploadedByActorId;
    }

    public Instant createdAt() {
        return createdAt;
    }

    public Instant updatedAt() {
        return updatedAt;
    }
}
