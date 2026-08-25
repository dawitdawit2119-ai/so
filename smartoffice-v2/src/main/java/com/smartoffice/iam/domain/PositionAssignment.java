package com.smartoffice.iam.domain;

import com.smartoffice.kernel.error.ConflictException;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

/**
 * An employee holding a position for a period — the actor identity of the
 * whole platform. "Who did this" everywhere (letters, approvals, documents)
 * is a position assignment, never a bare user account.
 */
public class PositionAssignment {

    public static final String STATUS_ACTIVE = "ACTIVE";
    public static final String STATUS_ENDED = "ENDED";

    private final String id;
    private final String tenantId;
    private final String employeeId;
    private final String positionId;
    private final String departmentId;
    private String status;
    private final Instant startDate;
    private Instant endDate;
    private Map<String, Object> attributes;
    private final Instant createdAt;
    private Instant updatedAt;

    public static PositionAssignment create(String tenantId, String employeeId, String positionId,
                                            String departmentId) {
        return new PositionAssignment(UUID.randomUUID().toString(), tenantId, employeeId, positionId,
                departmentId, STATUS_ACTIVE, Instant.now(), null, null, Instant.now(), Instant.now());
    }

    public PositionAssignment(String id, String tenantId, String employeeId, String positionId,
                              String departmentId, String status, Instant startDate, Instant endDate,
                              Map<String, Object> attributes, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.employeeId = employeeId;
        this.positionId = positionId;
        this.departmentId = departmentId;
        this.status = status;
        this.startDate = startDate;
        this.endDate = endDate;
        this.attributes = attributes == null ? new LinkedHashMap<>() : new LinkedHashMap<>(attributes);
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    /** The employee leaves the position (transfer, resignation, restructuring). */
    public void end() {
        if (STATUS_ENDED.equals(status)) {
            throw new ConflictException("assignment_already_ended", "This position assignment is already ended");
        }
        this.status = STATUS_ENDED;
        this.endDate = Instant.now();
        touch();
    }

    public boolean isActive() {
        return STATUS_ACTIVE.equals(status);
    }

    public void updateAttributes(Map<String, Object> validatedAttributes) {
        this.attributes = new LinkedHashMap<>(validatedAttributes);
        touch();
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

    public String employeeId() {
        return employeeId;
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
