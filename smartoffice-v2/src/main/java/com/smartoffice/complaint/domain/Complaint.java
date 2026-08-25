package com.smartoffice.complaint.domain;

import com.smartoffice.kernel.error.ConflictException;
import com.smartoffice.kernel.error.InvalidRequestException;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

/**
 * A customer complaint submitted from the public portal. The complainant gets
 * a tracking code (CMP-XXXXXX-ETH) and can check status anonymously; staff
 * route and resolve it. Contact details live in dynamic attributes so tenants
 * decide what to collect.
 */
public class Complaint {

    public static final String STATUS_SUBMITTED = "SUBMITTED";
    public static final String STATUS_IN_REVIEW = "IN_REVIEW";
    public static final String STATUS_RESOLVED = "RESOLVED";
    public static final String STATUS_DISMISSED = "DISMISSED";

    private final String id;
    private final String tenantId;
    private final String trackingCode;
    private final String subject;
    private final String description;
    private String departmentId;
    private String status;
    private String resolution;
    private Map<String, Object> attributes;
    private final Instant createdAt;
    private Instant updatedAt;

    public static Complaint submit(String tenantId, String trackingCode, String subject,
                                   String description, String departmentId,
                                   Map<String, Object> attributes) {
        if (subject == null || subject.isBlank()) {
            throw new InvalidRequestException("subject_required", "A complaint subject is required");
        }
        if (description == null || description.isBlank()) {
            throw new InvalidRequestException("description_required", "A complaint description is required");
        }
        return new Complaint(UUID.randomUUID().toString(), tenantId, trackingCode, subject, description,
                departmentId, STATUS_SUBMITTED, null, attributes, Instant.now(), Instant.now());
    }

    public Complaint(String id, String tenantId, String trackingCode, String subject, String description,
                     String departmentId, String status, String resolution,
                     Map<String, Object> attributes, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.trackingCode = trackingCode;
        this.subject = subject;
        this.description = description;
        this.departmentId = departmentId;
        this.status = status;
        this.resolution = resolution;
        this.attributes = attributes == null ? new LinkedHashMap<>() : new LinkedHashMap<>(attributes);
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public void startReview() {
        requireStatus(STATUS_SUBMITTED, "complaint_not_open");
        this.status = STATUS_IN_REVIEW;
        touch();
    }

    public void resolve(String resolution) {
        if (resolution == null || resolution.isBlank()) {
            throw new InvalidRequestException("resolution_required",
                    "Resolving a complaint requires a resolution note");
        }
        requireOpen();
        this.status = STATUS_RESOLVED;
        this.resolution = resolution;
        touch();
    }

    public void dismiss(String reason) {
        if (reason == null || reason.isBlank()) {
            throw new InvalidRequestException("dismissal_reason_required",
                    "Dismissing a complaint requires a reason");
        }
        requireOpen();
        this.status = STATUS_DISMISSED;
        this.resolution = reason;
        touch();
    }

    public void routeToDepartment(String departmentId) {
        requireOpen();
        this.departmentId = departmentId;
        touch();
    }

    private void requireOpen() {
        if (STATUS_RESOLVED.equals(status) || STATUS_DISMISSED.equals(status)) {
            throw new ConflictException("complaint_already_closed",
                    "Complaint is already closed (status: " + status + ")");
        }
    }

    private void requireStatus(String required, String code) {
        if (!required.equals(status)) {
            throw new ConflictException(code,
                    "Complaint must be in status " + required + " (current status: " + status + ")");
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

    public String trackingCode() {
        return trackingCode;
    }

    public String subject() {
        return subject;
    }

    public String description() {
        return description;
    }

    public String departmentId() {
        return departmentId;
    }

    public String status() {
        return status;
    }

    public String resolution() {
        return resolution;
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
