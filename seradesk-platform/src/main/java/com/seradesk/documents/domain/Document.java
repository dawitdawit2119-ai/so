package com.seradesk.documents.domain;

import com.seradesk.core.error.ConflictException;
import com.seradesk.core.error.InvalidRequestException;

import java.time.Instant;
import java.util.UUID;

/**
 * A managed document: named container whose bytes live in versioned objects in
 * storage. {@code activeVersionId} is what download/preview serves. Deletion
 * is soft (trash + restore).
 */
public class Document {

    private final String id;
    private final String tenantId;
    private final String ownerActorId;
    private final String folderId;
    private String name;
    private String activeVersionId;
    private Instant deletedAt;
    private final Instant createdAt;
    private Instant updatedAt;

    public static Document create(String tenantId, String ownerActorId, String folderId, String name) {
        if (name == null || name.isBlank()) {
            throw new InvalidRequestException("document_name_required", "A document name is required");
        }
        return new Document(UUID.randomUUID().toString(), tenantId, ownerActorId, folderId, name,
                null, null, Instant.now(), Instant.now());
    }

    public Document(String id, String tenantId, String ownerActorId, String folderId, String name,
                    String activeVersionId, Instant deletedAt, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.ownerActorId = ownerActorId;
        this.folderId = folderId;
        this.name = name;
        this.activeVersionId = activeVersionId;
        this.deletedAt = deletedAt;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public void rename(String newName) {
        this.name = newName;
        touch();
    }

    public void setActiveVersion(String versionId) {
        this.activeVersionId = versionId;
        touch();
    }

    public void softDelete() {
        if (deletedAt != null) {
            throw new ConflictException("document_already_deleted", "Document is already in the trash");
        }
        this.deletedAt = Instant.now();
        touch();
    }

    public void restore() {
        this.deletedAt = null;
        touch();
    }

    public boolean isDeleted() {
        return deletedAt != null;
    }

    private void touch() {
        this.updatedAt = Instant.now();
    }

    public String id() {
        return id;
    }

    public String tenantId() {
        return tenantId;
    }

    public String ownerActorId() {
        return ownerActorId;
    }

    public String folderId() {
        return folderId;
    }

    public String name() {
        return name;
    }

    public String activeVersionId() {
        return activeVersionId;
    }

    public Instant deletedAt() {
        return deletedAt;
    }

    public Instant createdAt() {
        return createdAt;
    }

    public Instant updatedAt() {
        return updatedAt;
    }
}
