package com.smartoffice.record.domain;

import com.smartoffice.kernel.error.ConflictException;

import java.time.Instant;
import java.util.UUID;

/**
 * The live approval cursor of a submitted letter: which position currently
 * holds it. In the standard workflow the letter climbs the reporting line —
 * each approval moves it to the position the current approver reports to,
 * until the top is reached and the letter is approved.
 */
public class ApprovalFlow {

    private final String id;
    private final String tenantId;
    private final String letterId;
    private String currentApproverPositionId;
    private boolean active;
    private boolean onReview;
    private Instant reviewStartedAt;
    private final Instant createdAt;
    private Instant updatedAt;
    private Instant completedAt;
    private String completedByActorId;

    public static ApprovalFlow start(String tenantId, String letterId, String firstApproverPositionId) {
        return new ApprovalFlow(UUID.randomUUID().toString(), tenantId, letterId, firstApproverPositionId,
                true, false, null, Instant.now(), Instant.now(), null, null);
    }

    public ApprovalFlow(String id, String tenantId, String letterId, String currentApproverPositionId,
                        boolean active, boolean onReview, Instant reviewStartedAt,
                        Instant createdAt, Instant updatedAt, Instant completedAt, String completedByActorId) {
        this.id = id;
        this.tenantId = tenantId;
        this.letterId = letterId;
        this.currentApproverPositionId = currentApproverPositionId;
        this.active = active;
        this.onReview = onReview;
        this.reviewStartedAt = reviewStartedAt;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.completedAt = completedAt;
        this.completedByActorId = completedByActorId;
    }

    /** Advance to the next approver up the reporting line. */
    public void moveTo(String nextApproverPositionId) {
        requireActive();
        this.currentApproverPositionId = nextApproverPositionId;
        this.onReview = false;
        this.reviewStartedAt = null;
        touch();
    }

    /** The current approver starts reviewing — starts the review SLA clock. */
    public void startReview() {
        requireActive();
        if (!onReview) {
            this.onReview = true;
            this.reviewStartedAt = Instant.now();
            touch();
        }
    }

    public void complete(String actorId) {
        requireActive();
        this.active = false;
        this.completedAt = Instant.now();
        this.completedByActorId = actorId;
        touch();
    }

    private void requireActive() {
        if (!active) {
            throw new ConflictException("approval_flow_not_active", "This approval flow is already completed");
        }
    }

    private void touch() {
        this.updatedAt = Instant.now();
    }

    public String id() {
        return id;
    }

    public String tenantId() {
        return tenantId;
    }

    public String letterId() {
        return letterId;
    }

    public String currentApproverPositionId() {
        return currentApproverPositionId;
    }

    public boolean active() {
        return active;
    }

    public boolean onReview() {
        return onReview;
    }

    public Instant reviewStartedAt() {
        return reviewStartedAt;
    }

    public Instant createdAt() {
        return createdAt;
    }

    public Instant updatedAt() {
        return updatedAt;
    }

    public Instant completedAt() {
        return completedAt;
    }

    public String completedByActorId() {
        return completedByActorId;
    }
}
