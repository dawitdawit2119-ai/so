package com.seradesk.documents.domain;

import com.seradesk.core.error.ConflictException;
import com.seradesk.core.error.InvalidRequestException;

import java.time.Instant;
import java.util.UUID;

/** A folder in an actor's drive. Folders form a tree; deletion is soft. */
public class Folder {

    private final String id;
    private final String tenantId;
    private final String ownerActorId;
    private final String parentFolderId;
    private String name;
    private Instant deletedAt;
    private final Instant createdAt;
    private Instant updatedAt;

    public static Folder create(String tenantId, String ownerActorId, String parentFolderId, String name) {
        if (name == null || name.isBlank()) {
            throw new InvalidRequestException("folder_name_required", "A folder name is required");
        }
        return new Folder(UUID.randomUUID().toString(), tenantId, ownerActorId, parentFolderId,
                name, null, Instant.now(), Instant.now());
    }

    public Folder(String id, String tenantId, String ownerActorId, String parentFolderId, String name,
                  Instant deletedAt, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.ownerActorId = ownerActorId;
        this.parentFolderId = parentFolderId;
        this.name = name;
        this.deletedAt = deletedAt;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public void rename(String newName) {
        this.name = newName;
        touch();
    }

    public void softDelete() {
        if (deletedAt != null) {
            throw new ConflictException("folder_already_deleted", "Folder is already in the trash");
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

    public String parentFolderId() {
        return parentFolderId;
    }

    public String name() {
        return name;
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
