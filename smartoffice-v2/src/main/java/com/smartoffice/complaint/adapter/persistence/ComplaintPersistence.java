package com.smartoffice.complaint.adapter.persistence;

import com.smartoffice.complaint.application.port.ComplaintRepositoryPort;
import com.smartoffice.complaint.domain.Complaint;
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
import java.util.Map;
import java.util.Optional;

@Entity
@Table(name = "complaints", schema = "complaint")
class ComplaintEntity {

    @Id
    @Column(name = "id", length = 64)
    String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    String tenantId;

    @Column(name = "tracking_code", nullable = false, length = 32)
    String trackingCode;

    @Column(name = "subject", nullable = false)
    String subject;

    @Column(name = "description", nullable = false, columnDefinition = "text")
    String description;

    @Column(name = "department_id", length = 64)
    String departmentId;

    @Column(name = "status", nullable = false, length = 32)
    String status;

    @Column(name = "resolution", columnDefinition = "text")
    String resolution;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "attributes", nullable = false, columnDefinition = "jsonb")
    Map<String, Object> attributes;

    @Column(name = "created_at", nullable = false)
    Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    Instant updatedAt;

    protected ComplaintEntity() {
        // JPA
    }

    static ComplaintEntity fromDomain(Complaint complaint) {
        ComplaintEntity entity = new ComplaintEntity();
        entity.id = complaint.id();
        entity.tenantId = complaint.tenantId();
        entity.trackingCode = complaint.trackingCode();
        entity.subject = complaint.subject();
        entity.description = complaint.description();
        entity.departmentId = complaint.departmentId();
        entity.status = complaint.status();
        entity.resolution = complaint.resolution();
        entity.attributes = complaint.attributes();
        entity.createdAt = complaint.createdAt();
        entity.updatedAt = complaint.updatedAt();
        return entity;
    }

    Complaint toDomain() {
        return new Complaint(id, tenantId, trackingCode, subject, description, departmentId, status,
                resolution, attributes, createdAt, updatedAt);
    }
}

interface ComplaintJpaRepository extends JpaRepository<ComplaintEntity, String> {

    Optional<ComplaintEntity> findByTenantIdAndId(String tenantId, String id);

    Optional<ComplaintEntity> findByTenantIdAndTrackingCode(String tenantId, String trackingCode);

    boolean existsByTenantIdAndTrackingCode(String tenantId, String trackingCode);

    List<ComplaintEntity> findByTenantIdAndDepartmentIdOrderByCreatedAtDesc(String tenantId,
                                                                           String departmentId);

    List<ComplaintEntity> findByTenantIdAndStatusOrderByCreatedAtDesc(String tenantId, String status);
}

@Component
class ComplaintRepositoryAdapter implements ComplaintRepositoryPort {

    private final ComplaintJpaRepository repository;

    ComplaintRepositoryAdapter(ComplaintJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public Complaint save(Complaint complaint) {
        return repository.save(ComplaintEntity.fromDomain(complaint)).toDomain();
    }

    @Override
    public Optional<Complaint> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(ComplaintEntity::toDomain);
    }

    @Override
    public Optional<Complaint> findByTrackingCode(String tenantId, String trackingCode) {
        return repository.findByTenantIdAndTrackingCode(tenantId, trackingCode)
                .map(ComplaintEntity::toDomain);
    }

    @Override
    public boolean existsByTrackingCode(String tenantId, String trackingCode) {
        return repository.existsByTenantIdAndTrackingCode(tenantId, trackingCode);
    }

    @Override
    public List<Complaint> findByDepartment(String tenantId, String departmentId) {
        return repository.findByTenantIdAndDepartmentIdOrderByCreatedAtDesc(tenantId, departmentId)
                .stream().map(ComplaintEntity::toDomain).toList();
    }

    @Override
    public List<Complaint> findByStatus(String tenantId, String status) {
        return repository.findByTenantIdAndStatusOrderByCreatedAtDesc(tenantId, status)
                .stream().map(ComplaintEntity::toDomain).toList();
    }
}
