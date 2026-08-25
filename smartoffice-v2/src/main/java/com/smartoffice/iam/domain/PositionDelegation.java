package com.smartoffice.iam.domain;

import com.smartoffice.kernel.error.ConflictException;
import com.smartoffice.kernel.error.InvalidRequestException;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

/**
 * A position temporarily handed to another employee ("acting on behalf of"),
 * optionally backed by a signed delegation letter. It starts PENDING and only
 * takes effect when the delegate accepts; while it is active, the original
 * holder is blocked from acting on the position.
 */
public class PositionDelegation {

    public static final String STATUS_PENDING = "PENDING";
    public static final String STATUS_ACTIVE = "ACTIVE";
    public static final String STATUS_REJECTED = "REJECTED";
    public static final String STATUS_ENDED = "ENDED";

    private final String id;
    private final String tenantId;
    /** The assignment being delegated out (the original holder's grant). */
    private final String delegatorAssignmentId;
    /** The employee who will act on the position. */
    private final String delegateEmployeeId;
    private final String positionId;
    private final String departmentId;
    private String status;
    private final Instant startDate;
    private Instant endDate;
    private final String delegationLetterRecordId;
    private Map<String, Object> attributes;
    private final Instant createdAt;
    private Instant updatedAt;

    public static PositionDelegation create(String tenantId, String delegatorAssignmentId,
                                            String delegateEmployeeId, String positionId, String departmentId,
                                            String delegationLetterRecordId,
                                            Instant startDate, Instant endDate) {
        if (startDate == null || endDate == null) {
            throw new InvalidRequestException("delegation_period_required",
                    "A delegation requires both a start and an end date");
        }
        if (!startDate.isBefore(endDate)) {
            throw new InvalidRequestException("start_date_cannot_be_after_end_date",
                    "Delegation start date must be before its end date");
        }
        return new PositionDelegation(UUID.randomUUID().toString(), tenantId, delegatorAssignmentId,
                delegateEmployeeId, positionId, departmentId, STATUS_PENDING, startDate, endDate,
                delegationLetterRecordId, null, Instant.now(), Instant.now());
    }

    public PositionDelegation(String id, String tenantId, String delegatorAssignmentId, String delegateEmployeeId,
                              String positionId, String departmentId, String status,
                              Instant startDate, Instant endDate, String delegationLetterRecordId,
                              Map<String, Object> attributes, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.delegatorAssignmentId = delegatorAssignmentId;
        this.delegateEmployeeId = delegateEmployeeId;
        this.positionId = positionId;
        this.departmentId = departmentId;
        this.status = status;
        this.startDate = startDate;
        this.endDate = endDate;
        this.delegationLetterRecordId = delegationLetterRecordId;
        this.attributes = attributes == null ? new LinkedHashMap<>() : new LinkedHashMap<>(attributes);
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public void accept() {
        requirePending("accepted");
        this.status = STATUS_ACTIVE;
        touch();
    }

    public void reject() {
        requirePending("rejected");
        this.status = STATUS_REJECTED;
        touch();
    }

    public void end() {
        if (STATUS_ENDED.equals(status)) {
            throw new ConflictException("delegation_already_ended", "Delegation is already ended");
        }
        if (!STATUS_ACTIVE.equals(status)) {
            throw new ConflictException("delegation_not_active",
                    "Only an active delegation can be ended (current status: " + status + ")");
        }
        this.status = STATUS_ENDED;
        this.endDate = Instant.now();
        touch();
    }

    public void extend(Instant newEndDate) {
        if (!STATUS_ACTIVE.equals(status) && !STATUS_PENDING.equals(status)) {
            throw new ConflictException("delegation_not_active",
                    "Only a pending or active delegation can be extended");
        }
        if (newEndDate.isBefore(Instant.now())) {
            throw new InvalidRequestException("end_date_is_in_the_past", "New end date is in the past");
        }
        if (!startDate.isBefore(newEndDate)) {
            throw new InvalidRequestException("start_date_cannot_be_after_end_date",
                    "Delegation start date must be before its end date");
        }
        this.endDate = newEndDate;
        touch();
    }

    /** Open = may still take (or is taking) effect: PENDING or ACTIVE. */
    public boolean isOpen() {
        return STATUS_PENDING.equals(status) || STATUS_ACTIVE.equals(status);
    }

    public boolean isActiveAt(Instant at) {
        return STATUS_ACTIVE.equals(status)
                && !at.isBefore(startDate)
                && (endDate == null || !at.isAfter(endDate));
    }

    /** Period overlap against a proposed window; closed delegations never overlap. */
    public boolean overlaps(Instant otherStart, Instant otherEnd) {
        if (!isOpen()) {
            return false;
        }
        return startDate.isBefore(otherEnd) && otherStart.isBefore(endDate == null ? Instant.MAX : endDate);
    }

    public void updateAttributes(Map<String, Object> validatedAttributes) {
        this.attributes = new LinkedHashMap<>(validatedAttributes);
        touch();
    }

    private void requirePending(String action) {
        if (!STATUS_PENDING.equals(status)) {
            throw new ConflictException("delegation_not_pending",
                    "Only a pending delegation can be " + action + " (current status: " + status + ")");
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

    public String delegatorAssignmentId() {
        return delegatorAssignmentId;
    }

    public String delegateEmployeeId() {
        return delegateEmployeeId;
    }

    public String positionId() {
        return positionId;
    }

    public String departmentId() {
        return departmentId;
    }

    public String status() {
        return status;
    }

    public Instant startDate() {
        return startDate;
    }

    public Instant endDate() {
        return endDate;
    }

    public String delegationLetterRecordId() {
        return delegationLetterRecordId;
    }

    public Map<String, Object> attributes() {
        return Map.copyOf(attributes);
    }

    public Instant createdAt() {
        return createdAt;
    }

    public Instant updatedAt() {
        return updatedAt;
    }
}
