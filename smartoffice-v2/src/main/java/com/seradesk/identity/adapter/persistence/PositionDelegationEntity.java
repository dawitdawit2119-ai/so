package com.seradesk.identity.adapter.persistence;

import com.seradesk.identity.domain.PositionDelegation;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.Map;

@Entity
@Table(name = "position_delegations", schema = "identity")
public class PositionDelegationEntity {

    @Id
    @Column(name = "id", length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "delegator_assignment_id", nullable = false, length = 64)
    private String delegatorAssignmentId;

    @Column(name = "delegate_employee_id", nullable = false, length = 64)
    private String delegateEmployeeId;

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

    @Column(name = "delegation_letter_record_id", length = 64)
    private String delegationLetterRecordId;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "attributes", nullable = false, columnDefinition = "jsonb")
    private Map<String, Object> attributes;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected PositionDelegationEntity() {
        // JPA
    }

    static PositionDelegationEntity fromDomain(PositionDelegation delegation) {
        PositionDelegationEntity entity = new PositionDelegationEntity();
        entity.id = delegation.id();
        entity.tenantId = delegation.tenantId();
        entity.delegatorAssignmentId = delegation.delegatorAssignmentId();
        entity.delegateEmployeeId = delegation.delegateEmployeeId();
        entity.positionId = delegation.positionId();
        entity.departmentId = delegation.departmentId();
        entity.status = delegation.status();
        entity.startDate = delegation.startDate();
        entity.endDate = delegation.endDate();
        entity.delegationLetterRecordId = delegation.delegationLetterRecordId();
        entity.attributes = delegation.attributes();
        entity.createdAt = delegation.createdAt();
        entity.updatedAt = delegation.updatedAt();
        return entity;
    }

    PositionDelegation toDomain() {
        return new PositionDelegation(id, tenantId, delegatorAssignmentId, delegateEmployeeId,
                positionId, departmentId, status, startDate, endDate, delegationLetterRecordId,
                attributes, createdAt, updatedAt);
    }
}
