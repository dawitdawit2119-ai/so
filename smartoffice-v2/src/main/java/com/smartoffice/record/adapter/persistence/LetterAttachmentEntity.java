package com.smartoffice.record.adapter.persistence;

import com.smartoffice.record.domain.LetterAttachment;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "letter_attachments", schema = "record")
public class LetterAttachmentEntity {

    @Id
    @Column(name = "id", length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "letter_id", nullable = false, length = 64)
    private String letterId;

    @Column(name = "file_name", nullable = false)
    private String fileName;

    @Column(name = "content_type", length = 128)
    private String contentType;

    @Column(name = "size_bytes", nullable = false)
    private long sizeBytes;

    @Column(name = "storage_key", nullable = false, length = 512)
    private String storageKey;

    @Column(name = "status", nullable = false, length = 32)
    private String status;

    @Column(name = "uploaded_by_actor_id", length = 64)
    private String uploadedByActorId;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected LetterAttachmentEntity() {
        // JPA
    }

    static LetterAttachmentEntity fromDomain(LetterAttachment attachment) {
        LetterAttachmentEntity entity = new LetterAttachmentEntity();
        entity.id = attachment.id();
        entity.tenantId = attachment.tenantId();
        entity.letterId = attachment.letterId();
        entity.fileName = attachment.fileName();
        entity.contentType = attachment.contentType();
        entity.sizeBytes = attachment.sizeBytes();
        entity.storageKey = attachment.storageKey();
        entity.status = attachment.status();
        entity.uploadedByActorId = attachment.uploadedByActorId();
        entity.createdAt = attachment.createdAt();
        entity.updatedAt = attachment.updatedAt();
        return entity;
    }

    LetterAttachment toDomain() {
        return new LetterAttachment(id, tenantId, letterId, fileName, contentType, sizeBytes,
                storageKey, status, uploadedByActorId, createdAt, updatedAt);
    }
}
