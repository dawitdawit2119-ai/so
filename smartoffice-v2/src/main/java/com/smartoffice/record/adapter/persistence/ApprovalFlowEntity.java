package com.smartoffice.record.adapter.persistence;

import com.smartoffice.record.domain.ApprovalFlow;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "approval_flows", schema = "record")
public class ApprovalFlowEntity {

    @Id
    @Column(name = "id", length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "letter_id", nullable = false, length = 64)
    private String letterId;

    @Column(name = "current_approver_position_id", nullable = false, length = 64)
    private String currentApproverPositionId;

    @Column(name = "is_active", nullable = false)
    private boolean active;

    @Column(name = "on_review", nullable = false)
    private boolean onReview;

    @Column(name = "review_started_at")
    private Instant reviewStartedAt;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "completed_at")
    private Instant completedAt;

    @Column(name = "completed_by_actor_id", length = 64)
    private String completedByActorId;

    protected ApprovalFlowEntity() {
        // JPA
    }

    static ApprovalFlowEntity fromDomain(ApprovalFlow flow) {
        ApprovalFlowEntity entity = new ApprovalFlowEntity();
        entity.id = flow.id();
        entity.tenantId = flow.tenantId();
        entity.letterId = flow.letterId();
        entity.currentApproverPositionId = flow.currentApproverPositionId();
        entity.active = flow.active();
        entity.onReview = flow.onReview();
        entity.reviewStartedAt = flow.reviewStartedAt();
        entity.createdAt = flow.createdAt();
        entity.updatedAt = flow.updatedAt();
        entity.completedAt = flow.completedAt();
        entity.completedByActorId = flow.completedByActorId();
        return entity;
    }

    ApprovalFlow toDomain() {
        return new ApprovalFlow(id, tenantId, letterId, currentApproverPositionId, active, onReview,
                reviewStartedAt, createdAt, updatedAt, completedAt, completedByActorId);
    }
}
