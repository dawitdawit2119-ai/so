package com.seradesk.identity.adapter.persistence;

import com.seradesk.identity.domain.Position;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.Map;

@Entity
@Table(name = "positions", schema = "identity")
public class PositionEntity {

    @Id
    @Column(name = "id", length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "department_id", nullable = false, length = 64)
    private String departmentId;

    @Column(name = "reports_to_position_id", length = 64)
    private String reportsToPositionId;

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "is_active", nullable = false)
    private boolean active;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "attributes", nullable = false, columnDefinition = "jsonb")
    private Map<String, Object> attributes;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected PositionEntity() {
        // JPA
    }

    static PositionEntity fromDomain(Position position) {
        PositionEntity entity = new PositionEntity();
        entity.id = position.id();
        entity.tenantId = position.tenantId();
        entity.departmentId = position.departmentId();
        entity.reportsToPositionId = position.reportsToPositionId();
        entity.title = position.title();
        entity.active = position.active();
        entity.attributes = position.attributes();
        entity.createdAt = position.createdAt();
        entity.updatedAt = position.updatedAt();
        return entity;
    }

    Position toDomain() {
        return new Position(id, tenantId, departmentId, reportsToPositionId, title, active,
                attributes, createdAt, updatedAt);
    }
}
