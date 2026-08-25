package com.seradesk.reservations.adapter.persistence;

import com.seradesk.reservations.domain.BookableResource;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.Map;

@Entity
@Table(name = "resources", schema = "reservations")
public class BookableResourceEntity {

    @Id
    @Column(name = "id", length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "resource_type", nullable = false, length = 64)
    private String resourceType;

    @Column(name = "department_id", length = 64)
    private String departmentId;

    @Column(name = "is_active", nullable = false)
    private boolean active;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "attributes", nullable = false, columnDefinition = "jsonb")
    private Map<String, Object> attributes;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected BookableResourceEntity() {
        // JPA
    }

    static BookableResourceEntity fromDomain(BookableResource resource) {
        BookableResourceEntity entity = new BookableResourceEntity();
        entity.id = resource.id();
        entity.tenantId = resource.tenantId();
        entity.name = resource.name();
        entity.resourceType = resource.resourceType();
        entity.departmentId = resource.departmentId();
        entity.active = resource.active();
        entity.attributes = resource.attributes();
        entity.createdAt = resource.createdAt();
        entity.updatedAt = resource.updatedAt();
        return entity;
    }

    BookableResource toDomain() {
        return new BookableResource(id, tenantId, name, resourceType, departmentId, active,
                attributes, createdAt, updatedAt);
    }
}
