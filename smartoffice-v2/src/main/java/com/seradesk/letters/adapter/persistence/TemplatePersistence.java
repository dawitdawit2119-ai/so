package com.seradesk.letters.adapter.persistence;

import com.seradesk.letters.application.port.LetterTemplateRepositoryPort;
import com.seradesk.letters.application.port.TemplateAssetRepositoryPort;
import com.seradesk.letters.domain.LetterTemplate;
import com.seradesk.letters.domain.TemplateAsset;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Entity
@Table(name = "letter_templates", schema = "letters")
class LetterTemplateEntity {

    @Id
    @Column(name = "id", length = 64)
    String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    String tenantId;

    @Column(name = "department_id", length = 64)
    String departmentId;

    @Column(name = "name", nullable = false)
    String name;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "layout", nullable = false, columnDefinition = "jsonb")
    String layoutJson;

    @Column(name = "status", nullable = false, length = 32)
    String status;

    @Column(name = "created_at", nullable = false)
    Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    Instant updatedAt;

    protected LetterTemplateEntity() {
    }

    static LetterTemplateEntity fromDomain(LetterTemplate template) {
        LetterTemplateEntity entity = new LetterTemplateEntity();
        entity.id = template.id();
        entity.tenantId = template.tenantId();
        entity.departmentId = template.departmentId();
        entity.name = template.name();
        entity.layoutJson = template.layoutJson();
        entity.status = template.status();
        entity.createdAt = template.createdAt();
        entity.updatedAt = template.updatedAt();
        return entity;
    }

    LetterTemplate toDomain() {
        return new LetterTemplate(id, tenantId, departmentId, name, layoutJson, status,
                createdAt, updatedAt);
    }
}

@Entity
@Table(name = "template_assets", schema = "letters")
class TemplateAssetEntity {

    @Id
    @Column(name = "id", length = 64)
    String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    String tenantId;

    @Column(name = "name", nullable = false)
    String name;

    @Column(name = "kind", nullable = false, length = 32)
    String kind;

    @Column(name = "content_type", length = 128)
    String contentType;

    @Column(name = "size_bytes", nullable = false)
    long sizeBytes;

    @Column(name = "storage_key", nullable = false, length = 512)
    String storageKey;

    @Column(name = "status", nullable = false, length = 32)
    String status;

    @Column(name = "uploaded_by", length = 64)
    String uploadedBy;

    @Column(name = "created_at", nullable = false)
    Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    Instant updatedAt;

    protected TemplateAssetEntity() {
    }

    static TemplateAssetEntity fromDomain(TemplateAsset asset) {
        TemplateAssetEntity entity = new TemplateAssetEntity();
        entity.id = asset.id();
        entity.tenantId = asset.tenantId();
        entity.name = asset.name();
        entity.kind = asset.kind();
        entity.contentType = asset.contentType();
        entity.sizeBytes = asset.sizeBytes();
        entity.storageKey = asset.storageKey();
        entity.status = asset.status();
        entity.uploadedBy = asset.uploadedBy();
        entity.createdAt = asset.createdAt();
        entity.updatedAt = asset.updatedAt();
        return entity;
    }

    TemplateAsset toDomain() {
        return new TemplateAsset(id, tenantId, name, kind, contentType, sizeBytes, storageKey,
                status, uploadedBy, createdAt, updatedAt);
    }
}

interface LetterTemplateJpaRepository extends JpaRepository<LetterTemplateEntity, String> {

    Optional<LetterTemplateEntity> findByTenantIdAndId(String tenantId, String id);

    List<LetterTemplateEntity> findByTenantIdOrderByUpdatedAtDesc(String tenantId);

    List<LetterTemplateEntity> findByTenantIdAndDepartmentIdAndStatusOrderByUpdatedAtDesc(
            String tenantId, String departmentId, String status);

    List<LetterTemplateEntity> findByTenantIdAndDepartmentIdIsNullAndStatusOrderByUpdatedAtDesc(
            String tenantId, String status);
}

interface TemplateAssetJpaRepository extends JpaRepository<TemplateAssetEntity, String> {

    Optional<TemplateAssetEntity> findByTenantIdAndId(String tenantId, String id);

    List<TemplateAssetEntity> findByTenantIdOrderByCreatedAtDesc(String tenantId);

    List<TemplateAssetEntity> findByTenantIdAndKindOrderByCreatedAtDesc(String tenantId, String kind);
}

@Component
class LetterTemplateRepositoryAdapter implements LetterTemplateRepositoryPort {

    private final LetterTemplateJpaRepository repository;

    LetterTemplateRepositoryAdapter(LetterTemplateJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public LetterTemplate save(LetterTemplate template) {
        return repository.save(LetterTemplateEntity.fromDomain(template)).toDomain();
    }

    @Override
    public Optional<LetterTemplate> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(LetterTemplateEntity::toDomain);
    }

    @Override
    public List<LetterTemplate> findAll(String tenantId) {
        return repository.findByTenantIdOrderByUpdatedAtDesc(tenantId).stream()
                .map(LetterTemplateEntity::toDomain).toList();
    }

    @Override
    public List<LetterTemplate> findActiveByDepartment(String tenantId, String departmentId) {
        return repository.findByTenantIdAndDepartmentIdAndStatusOrderByUpdatedAtDesc(
                        tenantId, departmentId, LetterTemplate.STATUS_ACTIVE).stream()
                .map(LetterTemplateEntity::toDomain).toList();
    }

    @Override
    public List<LetterTemplate> findActiveTenantWide(String tenantId) {
        return repository.findByTenantIdAndDepartmentIdIsNullAndStatusOrderByUpdatedAtDesc(
                        tenantId, LetterTemplate.STATUS_ACTIVE).stream()
                .map(LetterTemplateEntity::toDomain).toList();
    }
}

@Component
class TemplateAssetRepositoryAdapter implements TemplateAssetRepositoryPort {

    private final TemplateAssetJpaRepository repository;

    TemplateAssetRepositoryAdapter(TemplateAssetJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public TemplateAsset save(TemplateAsset asset) {
        return repository.save(TemplateAssetEntity.fromDomain(asset)).toDomain();
    }

    @Override
    public Optional<TemplateAsset> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(TemplateAssetEntity::toDomain);
    }

    @Override
    public List<TemplateAsset> findAll(String tenantId, String kind) {
        List<TemplateAssetEntity> rows = kind == null
                ? repository.findByTenantIdOrderByCreatedAtDesc(tenantId)
                : repository.findByTenantIdAndKindOrderByCreatedAtDesc(tenantId, kind);
        return rows.stream().map(TemplateAssetEntity::toDomain).toList();
    }
}
