package com.seradesk.letters.domain;

import com.seradesk.core.error.ConflictException;
import com.seradesk.core.error.InvalidRequestException;

import java.time.Instant;
import java.util.UUID;

/**
 * A reusable image asset for the letter designer — a scanned signature, a
 * rubber stamp, an official seal, a logo. Bytes live in object storage; the
 * row is PENDING_UPLOAD until the store confirms the object exists. Kinds are
 * open string codes.
 */
public class TemplateAsset {

    public static final String STATUS_PENDING_UPLOAD = "PENDING_UPLOAD";
    public static final String STATUS_UPLOADED = "UPLOADED";

    public static final long MAX_SIZE_BYTES = 10L * 1024 * 1024;

    private final String id;
    private final String tenantId;
    private String name;
    private final String kind;
    private final String contentType;
    private final long sizeBytes;
    private final String storageKey;
    private String status;
    private final String uploadedBy;
    private final Instant createdAt;
    private Instant updatedAt;

    public static TemplateAsset request(String tenantId, String name, String kind,
                                        String contentType, long sizeBytes, String uploadedBy) {
        if (name == null || name.isBlank()) {
            throw new InvalidRequestException("asset_name_required", "An asset name is required");
        }
        if (kind == null || kind.isBlank()) {
            throw new InvalidRequestException("asset_kind_required",
                    "An asset kind is required (SIGNATURE, SEAL, STAMP, LOGO, ...)");
        }
        if (sizeBytes <= 0 || sizeBytes > MAX_SIZE_BYTES) {
            throw new InvalidRequestException("asset_size_invalid",
                    "Asset size must be between 1 byte and " + (MAX_SIZE_BYTES / (1024 * 1024)) + " MB");
        }
        String id = UUID.randomUUID().toString();
        String storageKey = tenantId + "/template-assets/" + id + "/" + sanitize(name);
        return new TemplateAsset(id, tenantId, name, kind, contentType, sizeBytes, storageKey,
                STATUS_PENDING_UPLOAD, uploadedBy, Instant.now(), Instant.now());
    }

    public TemplateAsset(String id, String tenantId, String name, String kind, String contentType,
                         long sizeBytes, String storageKey, String status, String uploadedBy,
                         Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.name = name;
        this.kind = kind;
        this.contentType = contentType;
        this.sizeBytes = sizeBytes;
        this.storageKey = storageKey;
        this.status = status;
        this.uploadedBy = uploadedBy;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public void confirmUploaded() {
        if (STATUS_UPLOADED.equals(status)) {
            throw new ConflictException("asset_already_uploaded", "Asset is already confirmed");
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

    public String name() {
        return name;
    }

    public String kind() {
        return kind;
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

    public String uploadedBy() {
        return uploadedBy;
    }

    public Instant createdAt() {
        return createdAt;
    }

    public Instant updatedAt() {
        return updatedAt;
    }
}
