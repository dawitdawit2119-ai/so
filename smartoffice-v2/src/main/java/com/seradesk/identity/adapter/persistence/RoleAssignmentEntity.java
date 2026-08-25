package com.seradesk.identity.adapter.persistence;

import com.seradesk.identity.domain.RoleAssignment;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "role_assignments", schema = "identity")
public class RoleAssignmentEntity {

    @Id
    @Column(name = "id", length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "role_id", nullable = false, length = 64)
    private String roleId;

    @Column(name = "subject_type", nullable = false, length = 32)
    private String subjectType;

    @Column(name = "subject_id", nullable = false, length = 64)
    private String subjectId;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected RoleAssignmentEntity() {
        // JPA
    }

    static RoleAssignmentEntity fromDomain(RoleAssignment assignment) {
        RoleAssignmentEntity entity = new RoleAssignmentEntity();
        entity.id = assignment.id();
        entity.tenantId = assignment.tenantId();
        entity.roleId = assignment.roleId();
        entity.subjectType = assignment.subjectType();
        entity.subjectId = assignment.subjectId();
        entity.createdAt = assignment.createdAt();
        return entity;
    }

    RoleAssignment toDomain() {
        return new RoleAssignment(id, tenantId, roleId, subjectType, subjectId, createdAt);
    }
}
