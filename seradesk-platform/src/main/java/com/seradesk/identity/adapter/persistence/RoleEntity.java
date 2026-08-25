package com.seradesk.identity.adapter.persistence;

import com.seradesk.identity.domain.Role;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Entity
@Table(name = "roles", schema = "identity")
public class RoleEntity {

    @Id
    @Column(name = "id", length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "name", nullable = false)
    private String name;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "permissions", nullable = false, columnDefinition = "jsonb")
    private List<String> permissions;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected RoleEntity() {
        // JPA
    }

    static RoleEntity fromDomain(Role role) {
        RoleEntity entity = new RoleEntity();
        entity.id = role.id();
        entity.tenantId = role.tenantId();
        entity.name = role.name();
        entity.permissions = List.copyOf(role.permissions());
        entity.createdAt = role.createdAt();
        entity.updatedAt = role.updatedAt();
        return entity;
    }

    Role toDomain() {
        Set<String> set = permissions == null ? Set.of() : new LinkedHashSet<>(permissions);
        return new Role(id, tenantId, name, set, createdAt, updatedAt);
    }
}
