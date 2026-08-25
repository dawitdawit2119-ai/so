package com.seradesk.documents.adapter.persistence;

import com.seradesk.documents.application.port.DocumentRepositoryPort;
import com.seradesk.documents.application.port.DocumentShareRepositoryPort;
import com.seradesk.documents.application.port.DocumentVersionRepositoryPort;
import com.seradesk.documents.application.port.FolderRepositoryPort;
import com.seradesk.documents.domain.Document;
import com.seradesk.documents.domain.DocumentShare;
import com.seradesk.documents.domain.DocumentVersion;
import com.seradesk.documents.domain.Folder;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Entity
@Table(name = "folders", schema = "documents")
class FolderEntity {
    @Id
    @Column(name = "id", length = 64)
    String id;
    @Column(name = "tenant_id", nullable = false, length = 64)
    String tenantId;
    @Column(name = "owner_actor_id", nullable = false, length = 64)
    String ownerActorId;
    @Column(name = "parent_folder_id", length = 64)
    String parentFolderId;
    @Column(name = "name", nullable = false)
    String name;
    @Column(name = "deleted_at")
    Instant deletedAt;
    @Column(name = "created_at", nullable = false)
    Instant createdAt;
    @Column(name = "updated_at", nullable = false)
    Instant updatedAt;

    protected FolderEntity() {
    }

    static FolderEntity fromDomain(Folder f) {
        FolderEntity e = new FolderEntity();
        e.id = f.id();
        e.tenantId = f.tenantId();
        e.ownerActorId = f.ownerActorId();
        e.parentFolderId = f.parentFolderId();
        e.name = f.name();
        e.deletedAt = f.deletedAt();
        e.createdAt = f.createdAt();
        e.updatedAt = f.updatedAt();
        return e;
    }

    Folder toDomain() {
        return new Folder(id, tenantId, ownerActorId, parentFolderId, name, deletedAt, createdAt, updatedAt);
    }
}

@Entity
@Table(name = "documents", schema = "documents")
class DocumentEntity {
    @Id
    @Column(name = "id", length = 64)
    String id;
    @Column(name = "tenant_id", nullable = false, length = 64)
    String tenantId;
    @Column(name = "owner_actor_id", nullable = false, length = 64)
    String ownerActorId;
    @Column(name = "folder_id", length = 64)
    String folderId;
    @Column(name = "name", nullable = false)
    String name;
    @Column(name = "active_version_id", length = 64)
    String activeVersionId;
    @Column(name = "deleted_at")
    Instant deletedAt;
    @Column(name = "created_at", nullable = false)
    Instant createdAt;
    @Column(name = "updated_at", nullable = false)
    Instant updatedAt;

    protected DocumentEntity() {
    }

    static DocumentEntity fromDomain(Document d) {
        DocumentEntity e = new DocumentEntity();
        e.id = d.id();
        e.tenantId = d.tenantId();
        e.ownerActorId = d.ownerActorId();
        e.folderId = d.folderId();
        e.name = d.name();
        e.activeVersionId = d.activeVersionId();
        e.deletedAt = d.deletedAt();
        e.createdAt = d.createdAt();
        e.updatedAt = d.updatedAt();
        return e;
    }

    Document toDomain() {
        return new Document(id, tenantId, ownerActorId, folderId, name, activeVersionId,
                deletedAt, createdAt, updatedAt);
    }
}

@Entity
@Table(name = "document_versions", schema = "documents")
class DocumentVersionEntity {
    @Id
    @Column(name = "id", length = 64)
    String id;
    @Column(name = "tenant_id", nullable = false, length = 64)
    String tenantId;
    @Column(name = "document_id", nullable = false, length = 64)
    String documentId;
    @Column(name = "version_number", nullable = false)
    int versionNumber;
    @Column(name = "content_type", length = 128)
    String contentType;
    @Column(name = "size_bytes", nullable = false)
    long sizeBytes;
    @Column(name = "storage_key", nullable = false, length = 512)
    String storageKey;
    @Column(name = "status", nullable = false, length = 32)
    String status;
    @Column(name = "created_by_actor_id", length = 64)
    String createdByActorId;
    @Column(name = "created_at", nullable = false)
    Instant createdAt;
    @Column(name = "updated_at", nullable = false)
    Instant updatedAt;

    protected DocumentVersionEntity() {
    }

    static DocumentVersionEntity fromDomain(DocumentVersion v) {
        DocumentVersionEntity e = new DocumentVersionEntity();
        e.id = v.id();
        e.tenantId = v.tenantId();
        e.documentId = v.documentId();
        e.versionNumber = v.versionNumber();
        e.contentType = v.contentType();
        e.sizeBytes = v.sizeBytes();
        e.storageKey = v.storageKey();
        e.status = v.status();
        e.createdByActorId = v.createdByActorId();
        e.createdAt = v.createdAt();
        e.updatedAt = v.updatedAt();
        return e;
    }

    DocumentVersion toDomain() {
        return new DocumentVersion(id, tenantId, documentId, versionNumber, contentType, sizeBytes,
                storageKey, status, createdByActorId, createdAt, updatedAt);
    }
}

@Entity
@Table(name = "document_shares", schema = "documents")
class DocumentShareEntity {
    @Id
    @Column(name = "id", length = 64)
    String id;
    @Column(name = "tenant_id", nullable = false, length = 64)
    String tenantId;
    @Column(name = "document_id", nullable = false, length = 64)
    String documentId;
    @Column(name = "subject_type", nullable = false, length = 32)
    String subjectType;
    @Column(name = "subject_id", nullable = false, length = 64)
    String subjectId;
    @Column(name = "permission", nullable = false, length = 32)
    String permission;
    @Column(name = "created_by_actor_id", length = 64)
    String createdByActorId;
    @Column(name = "created_at", nullable = false)
    Instant createdAt;

    protected DocumentShareEntity() {
    }

    static DocumentShareEntity fromDomain(DocumentShare s) {
        DocumentShareEntity e = new DocumentShareEntity();
        e.id = s.id();
        e.tenantId = s.tenantId();
        e.documentId = s.documentId();
        e.subjectType = s.subjectType();
        e.subjectId = s.subjectId();
        e.permission = s.permission();
        e.createdByActorId = s.createdByActorId();
        e.createdAt = s.createdAt();
        return e;
    }

    DocumentShare toDomain() {
        return new DocumentShare(id, tenantId, documentId, subjectType, subjectId, permission,
                createdByActorId, createdAt);
    }
}

interface FolderJpaRepository extends JpaRepository<FolderEntity, String> {
    Optional<FolderEntity> findByTenantIdAndId(String tenantId, String id);

    List<FolderEntity> findByTenantIdAndOwnerActorIdAndParentFolderIdAndDeletedAtIsNullOrderByName(
            String tenantId, String ownerActorId, String parentFolderId);

    List<FolderEntity> findByTenantIdAndOwnerActorIdAndParentFolderIdIsNullAndDeletedAtIsNullOrderByName(
            String tenantId, String ownerActorId);
}

interface DocumentJpaRepository extends JpaRepository<DocumentEntity, String> {
    Optional<DocumentEntity> findByTenantIdAndId(String tenantId, String id);

    List<DocumentEntity> findByTenantIdAndOwnerActorIdAndFolderIdAndDeletedAtIsNullOrderByName(
            String tenantId, String ownerActorId, String folderId);

    List<DocumentEntity> findByTenantIdAndOwnerActorIdAndFolderIdIsNullAndDeletedAtIsNullOrderByName(
            String tenantId, String ownerActorId);

    List<DocumentEntity> findByTenantIdAndOwnerActorIdAndDeletedAtIsNotNullOrderByUpdatedAtDesc(
            String tenantId, String ownerActorId);

    List<DocumentEntity> findByTenantIdAndIdIn(String tenantId, Collection<String> ids);

    List<DocumentEntity> findByTenantIdAndOwnerActorIdAndDeletedAtIsNullAndNameContainingIgnoreCaseOrderByName(
            String tenantId, String ownerActorId, String name);
}

interface DocumentVersionJpaRepository extends JpaRepository<DocumentVersionEntity, String> {
    Optional<DocumentVersionEntity> findByTenantIdAndId(String tenantId, String id);

    List<DocumentVersionEntity> findByTenantIdAndDocumentIdOrderByVersionNumberDesc(
            String tenantId, String documentId);

    @Query("SELECT COALESCE(MAX(v.versionNumber), 0) FROM DocumentVersionEntity v "
            + "WHERE v.tenantId = :tenantId AND v.documentId = :documentId")
    int maxVersionNumber(@Param("tenantId") String tenantId, @Param("documentId") String documentId);
}

interface DocumentShareJpaRepository extends JpaRepository<DocumentShareEntity, String> {
    Optional<DocumentShareEntity> findByTenantIdAndId(String tenantId, String id);

    List<DocumentShareEntity> findByTenantIdAndDocumentId(String tenantId, String documentId);

    List<DocumentShareEntity> findByTenantIdAndSubjectIdIn(String tenantId, Collection<String> subjectIds);
}

@Component
class FolderRepositoryAdapter implements FolderRepositoryPort {
    private final FolderJpaRepository repository;

    FolderRepositoryAdapter(FolderJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public Folder save(Folder folder) {
        return repository.save(FolderEntity.fromDomain(folder)).toDomain();
    }

    @Override
    public Optional<Folder> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(FolderEntity::toDomain);
    }

    @Override
    public List<Folder> findChildren(String tenantId, String ownerActorId, String parentFolderId) {
        List<FolderEntity> rows = parentFolderId == null
                ? repository.findByTenantIdAndOwnerActorIdAndParentFolderIdIsNullAndDeletedAtIsNullOrderByName(
                        tenantId, ownerActorId)
                : repository.findByTenantIdAndOwnerActorIdAndParentFolderIdAndDeletedAtIsNullOrderByName(
                        tenantId, ownerActorId, parentFolderId);
        return rows.stream().map(FolderEntity::toDomain).toList();
    }
}

@Component
class DocumentRepositoryAdapter implements DocumentRepositoryPort {
    private final DocumentJpaRepository repository;

    DocumentRepositoryAdapter(DocumentJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public Document save(Document document) {
        return repository.save(DocumentEntity.fromDomain(document)).toDomain();
    }

    @Override
    public Optional<Document> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(DocumentEntity::toDomain);
    }

    @Override
    public List<Document> findInFolder(String tenantId, String ownerActorId, String folderId) {
        List<DocumentEntity> rows = folderId == null
                ? repository.findByTenantIdAndOwnerActorIdAndFolderIdIsNullAndDeletedAtIsNullOrderByName(
                        tenantId, ownerActorId)
                : repository.findByTenantIdAndOwnerActorIdAndFolderIdAndDeletedAtIsNullOrderByName(
                        tenantId, ownerActorId, folderId);
        return rows.stream().map(DocumentEntity::toDomain).toList();
    }

    @Override
    public List<Document> findTrashed(String tenantId, String ownerActorId) {
        return repository.findByTenantIdAndOwnerActorIdAndDeletedAtIsNotNullOrderByUpdatedAtDesc(
                        tenantId, ownerActorId).stream()
                .map(DocumentEntity::toDomain).toList();
    }

    @Override
    public List<Document> findByIds(String tenantId, Collection<String> ids) {
        if (ids.isEmpty()) {
            return List.of();
        }
        return repository.findByTenantIdAndIdIn(tenantId, ids).stream()
                .map(DocumentEntity::toDomain).toList();
    }

    @Override
    public List<Document> searchByName(String tenantId, String ownerActorId, String query) {
        return repository
                .findByTenantIdAndOwnerActorIdAndDeletedAtIsNullAndNameContainingIgnoreCaseOrderByName(
                        tenantId, ownerActorId, query)
                .stream().map(DocumentEntity::toDomain).toList();
    }
}

@Component
class DocumentVersionRepositoryAdapter implements DocumentVersionRepositoryPort {
    private final DocumentVersionJpaRepository repository;

    DocumentVersionRepositoryAdapter(DocumentVersionJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public DocumentVersion save(DocumentVersion version) {
        return repository.save(DocumentVersionEntity.fromDomain(version)).toDomain();
    }

    @Override
    public Optional<DocumentVersion> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(DocumentVersionEntity::toDomain);
    }

    @Override
    public List<DocumentVersion> findByDocument(String tenantId, String documentId) {
        return repository.findByTenantIdAndDocumentIdOrderByVersionNumberDesc(tenantId, documentId)
                .stream().map(DocumentVersionEntity::toDomain).toList();
    }

    @Override
    public int maxVersionNumber(String tenantId, String documentId) {
        return repository.maxVersionNumber(tenantId, documentId);
    }
}

@Component
class DocumentShareRepositoryAdapter implements DocumentShareRepositoryPort {
    private final DocumentShareJpaRepository repository;

    DocumentShareRepositoryAdapter(DocumentShareJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public DocumentShare save(DocumentShare share) {
        return repository.save(DocumentShareEntity.fromDomain(share)).toDomain();
    }

    @Override
    public Optional<DocumentShare> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(DocumentShareEntity::toDomain);
    }

    @Override
    public void delete(String tenantId, String id) {
        repository.findByTenantIdAndId(tenantId, id).ifPresent(repository::delete);
    }

    @Override
    public List<DocumentShare> findByDocument(String tenantId, String documentId) {
        return repository.findByTenantIdAndDocumentId(tenantId, documentId).stream()
                .map(DocumentShareEntity::toDomain).toList();
    }

    @Override
    public List<DocumentShare> findForSubjects(String tenantId, Collection<String> subjectIds) {
        if (subjectIds.isEmpty()) {
            return List.of();
        }
        return repository.findByTenantIdAndSubjectIdIn(tenantId, subjectIds).stream()
                .map(DocumentShareEntity::toDomain).toList();
    }
}
