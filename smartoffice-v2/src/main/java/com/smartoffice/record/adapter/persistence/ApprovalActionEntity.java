package com.smartoffice.record.adapter.persistence;

import com.smartoffice.record.domain.ApprovalAction;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "approval_actions", schema = "record")
public class ApprovalActionEntity {

    @Id
    @Column(name = "id", length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "letter_id", nullable = false, length = 64)
    private String letterId;

    @Column(name = "flow_id", length = 64)
    private String flowId;

    @Column(name = "actor_id", length = 64)
    private String actorId;

    @Column(name = "position_id", length = 64)
    private String positionId;

    @Column(name = "action", nullable = false, length = 40)
    private String action;

    @Column(name = "remark", columnDefinition = "text")
    private String remark;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "created_at_ethiopian", length = 64)
    private String createdAtEthiopian;

    protected ApprovalActionEntity() {
        // JPA
    }

    static ApprovalActionEntity fromDomain(ApprovalAction action) {
        ApprovalActionEntity entity = new ApprovalActionEntity();
        entity.id = action.id();
        entity.tenantId = action.tenantId();
        entity.letterId = action.letterId();
        entity.flowId = action.flowId();
        entity.actorId = action.actorId();
        entity.positionId = action.positionId();
        entity.action = action.action();
        entity.remark = action.remark();
        entity.createdAt = action.createdAt();
        entity.createdAtEthiopian = action.createdAtEthiopian();
        return entity;
    }

    ApprovalAction toDomain() {
        return new ApprovalAction(id, tenantId, letterId, flowId, actorId, positionId, action, remark,
                createdAt, createdAtEthiopian);
    }
}
