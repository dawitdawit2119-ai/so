package com.seradesk.identity.adapter.persistence;

import com.seradesk.identity.domain.Organization;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.Map;

@Entity
@Table(name = "organizations", schema = "identity")
public class OrganizationEntity {

    @Id
    @Column(name = "id", length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "status", nullable = false, length = 32)
    private String status;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "attributes", nullable = false, columnDefinition = "jsonb")
    private Map<String, Object> attributes;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected OrganizationEntity() {
        // JPA
    }

    static OrganizationEntity fromDomain(Organization organization) {
        OrganizationEntity entity = new OrganizationEntity();
        entity.id = organization.id();
        entity.tenantId = organization.tenantId();
        entity.name = organization.name();
        entity.status = organization.status();
        entity.attributes = organization.attributes();
        entity.createdAt = organization.createdAt();
        entity.updatedAt = organization.updatedAt();
        return entity;
    }

    Organization toDomain() {
        return new Organization(id, tenantId, name, status, attributes, createdAt, updatedAt);
    }
}
