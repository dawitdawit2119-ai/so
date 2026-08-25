package com.seradesk.identity.adapter.persistence;

import com.seradesk.identity.domain.PositionAssignment;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.Map;

@Entity
@Table(name = "position_assignments", schema = "identity")
public class PositionAssignmentEntity {

    @Id
    @Column(name = "id", length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "employee_id", nullable = false, length = 64)
    private String employeeId;

    @Column(name = "position_id", nullable = false, length = 64)
    private String positionId;

    @Column(name = "department_id", nullable = false, length = 64)
    private String departmentId;

    @Column(name = "status", nullable = false, length = 32)
    private String status;

    @Column(name = "start_date", nullable = false)
    private Instant startDate;

    @Column(name = "end_date")
    private Instant endDate;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "attributes", nullable = false, columnDefinition = "jsonb")
    private Map<String, Object> attributes;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected PositionAssignmentEntity() {
        // JPA
    }

    static PositionAssignmentEntity fromDomain(PositionAssignment assignment) {
        PositionAssignmentEntity entity = new PositionAssignmentEntity();
        entity.id = assignment.id();
        entity.tenantId = assignment.tenantId();
        entity.employeeId = assignment.employeeId();
        entity.positionId = assignment.positionId();
        entity.departmentId = assignment.departmentId();
        entity.status = assignment.status();
        entity.startDate = assignment.startDate();
        entity.endDate = assignment.endDate();
        entity.attributes = assignment.attributes();
        entity.createdAt = assignment.createdAt();
        entity.updatedAt = assignment.updatedAt();
        return entity;
    }

    PositionAssignment toDomain() {
        return new PositionAssignment(id, tenantId, employeeId, positionId, departmentId, status,
                startDate, endDate, attributes, createdAt, updatedAt);
    }
}
