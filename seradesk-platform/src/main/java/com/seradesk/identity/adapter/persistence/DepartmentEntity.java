package com.seradesk.identity.adapter.persistence;

import com.seradesk.identity.domain.Department;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.Map;

@Entity
@Table(name = "departments", schema = "identity")
public class DepartmentEntity {

    @Id
    @Column(name = "id", length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "organization_id", nullable = false, length = 64)
    private String organizationId;

    @Column(name = "parent_department_id", length = 64)
    private String parentDepartmentId;

    @Column(name = "name", nullable = false)
    private String name;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "attributes", nullable = false, columnDefinition = "jsonb")
    private Map<String, Object> attributes;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected DepartmentEntity() {
        // JPA
    }

    static DepartmentEntity fromDomain(Department department) {
        DepartmentEntity entity = new DepartmentEntity();
        entity.id = department.id();
        entity.tenantId = department.tenantId();
        entity.organizationId = department.organizationId();
        entity.parentDepartmentId = department.parentDepartmentId();
        entity.name = department.name();
        entity.attributes = department.attributes();
        entity.createdAt = department.createdAt();
        entity.updatedAt = department.updatedAt();
        return entity;
    }

    Department toDomain() {
        return new Department(id, tenantId, organizationId, parentDepartmentId, name,
                attributes, createdAt, updatedAt);
    }
}
