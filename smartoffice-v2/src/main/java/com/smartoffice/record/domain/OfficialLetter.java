package com.smartoffice.record.domain;

import com.smartoffice.kernel.error.ConflictException;
import com.smartoffice.kernel.error.InvalidRequestException;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

/**
 * Aggregate root: an official letter (correspondence). Lifecycle:
 *
 * <pre>
 * DRAFT → SUBMITTED → APPROVED → DISPATCHED
 *            │  ↑
 *            │  └── (resubmit after edits)
 *            ├────→ RETURNED_FOR_ADJUSTMENT
 *            └────→ REJECTED
 * </pre>
 *
 * Statuses and letter types are open string codes (tenants can introduce new
 * letter types as data); the codes below are the ones the workflow engine
 * itself gives meaning to. Every lifecycle timestamp is paired with its
 * Ethiopian-calendar rendering.
 */
public class OfficialLetter {

    public static final String STATUS_DRAFT = "DRAFT";
    public static final String STATUS_SUBMITTED = "SUBMITTED";
    public static final String STATUS_RETURNED_FOR_ADJUSTMENT = "RETURNED_FOR_ADJUSTMENT";
    public static final String STATUS_REJECTED = "REJECTED";
    public static final String STATUS_APPROVED = "APPROVED";
    public static final String STATUS_DISPATCHED = "DISPATCHED";

    private final String id;
    private final String tenantId;
    private final String departmentId;
    /** The author's actor grant (assignment or delegation) — the platform's actor identity. */
    private final String authorActorId;
    private final String authorPositionId;
    private final String letterType;
    private String subject;
    private String body;
    private String referenceNumber;
    private String status;
    private boolean urgent;
    private boolean confidential;
    private boolean locked;
    private Map<String, Object> attributes;
    private final Instant createdAt;
    private Instant updatedAt;
    private Instant submittedAt;
    private String submittedAtEthiopian;
    private Instant approvedAt;
    private String approvedAtEthiopian;
    private Instant dispatchedAt;
    private String dispatchedAtEthiopian;

    public static OfficialLetter draft(String tenantId, String departmentId, String authorActorId,
                                       String authorPositionId, String letterType, String subject,
                                       String body, Map<String, Object> attributes) {
        if (letterType == null || letterType.isBlank()) {
            throw new InvalidRequestException("letter_type_required", "A letter type is required");
        }
        OfficialLetter letter = new OfficialLetter(UUID.randomUUID().toString(), tenantId, departmentId,
                authorActorId, authorPositionId, letterType, subject, body, null, STATUS_DRAFT,
                false, false, false, attributes, Instant.now(), Instant.now(),
                null, null, null, null, null, null);
        return letter;
    }

    public OfficialLetter(String id, String tenantId, String departmentId, String authorActorId,
                          String authorPositionId, String letterType, String subject, String body,
                          String referenceNumber, String status, boolean urgent, boolean confidential,
                          boolean locked, Map<String, Object> attributes, Instant createdAt, Instant updatedAt,
                          Instant submittedAt, String submittedAtEthiopian,
                          Instant approvedAt, String approvedAtEthiopian,
                          Instant dispatchedAt, String dispatchedAtEthiopian) {
        this.id = id;
        this.tenantId = tenantId;
        this.departmentId = departmentId;
        this.authorActorId = authorActorId;
        this.authorPositionId = authorPositionId;
        this.letterType = letterType;
        this.subject = subject;
        this.body = body;
        this.referenceNumber = referenceNumber;
        this.status = status;
        this.urgent = urgent;
        this.confidential = confidential;
        this.locked = locked;
        this.attributes = attributes == null ? new LinkedHashMap<>() : new LinkedHashMap<>(attributes);
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.submittedAt = submittedAt;
        this.submittedAtEthiopian = submittedAtEthiopian;
        this.approvedAt = approvedAt;
        this.approvedAtEthiopian = approvedAtEthiopian;
        this.dispatchedAt = dispatchedAt;
        this.dispatchedAtEthiopian = dispatchedAtEthiopian;
    }

    public void updateContent(String subject, String body) {
        if (locked) {
            throw new ConflictException("letter_locked", "A locked letter cannot be edited");
        }
        if (!STATUS_DRAFT.equals(status) && !STATUS_RETURNED_FOR_ADJUSTMENT.equals(status)) {
            throw new ConflictException("letter_not_editable",
                    "Only a draft or returned letter can be edited (current status: " + status + ")");
        }
        this.subject = subject;
        this.body = body;
        touch();
    }

    public void updateAttributes(Map<String, Object> validatedAttributes) {
        this.attributes = new LinkedHashMap<>(validatedAttributes);
        touch();
    }

    public void submit() {
        if (!STATUS_DRAFT.equals(status) && !STATUS_RETURNED_FOR_ADJUSTMENT.equals(status)) {
            throw new ConflictException("letter_not_submittable",
                    "Only a draft or returned letter can be submitted (current status: " + status + ")");
        }
        this.status = STATUS_SUBMITTED;
        this.submittedAt = Instant.now();
        this.submittedAtEthiopian = nowEthiopian();
        touch();
    }

    public void returnForAdjustment() {
        requireStatus(STATUS_SUBMITTED, "letter_not_in_workflow");
        this.status = STATUS_RETURNED_FOR_ADJUSTMENT;
        touch();
    }

    public void reject() {
        requireStatus(STATUS_SUBMITTED, "letter_not_in_workflow");
        this.status = STATUS_REJECTED;
        touch();
    }

    public void approve() {
        requireStatus(STATUS_SUBMITTED, "letter_not_in_workflow");
        this.status = STATUS_APPROVED;
        this.approvedAt = Instant.now();
        this.approvedAtEthiopian = nowEthiopian();
        touch();
    }

    public void dispatch(String referenceNumber) {
        if (STATUS_DISPATCHED.equals(status)) {
            throw new ConflictException("letter_already_dispatched", "Letter is already dispatched");
        }
        if (!STATUS_APPROVED.equals(status)) {
            throw new ConflictException("can_not_dispatch_unapproved_letter",
                    "Only an approved letter can be dispatched (current status: " + status + ")");
        }
        this.referenceNumber = referenceNumber;
        this.status = STATUS_DISPATCHED;
        this.dispatchedAt = Instant.now();
        this.dispatchedAtEthiopian = nowEthiopian();
        touch();
    }

    public void markUrgent() {
        this.urgent = true;
        touch();
    }

    public void markConfidential() {
        this.confidential = true;
        touch();
    }

    public void lock() {
        this.locked = true;
        touch();
    }

    private void requireStatus(String required, String code) {
        if (!required.equals(status)) {
            throw new ConflictException(code,
                    "Letter must be in status " + required + " (current status: " + status + ")");
        }
    }

    private static String nowEthiopian() {
        return EthiopianDate.of(LocalDate.now(ZoneId.of("Africa/Addis_Ababa"))).format();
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

    public String departmentId() {
        return departmentId;
    }

    public String authorActorId() {
        return authorActorId;
    }

    public String authorPositionId() {
        return authorPositionId;
    }

    public String letterType() {
        return letterType;
    }

    public String subject() {
        return subject;
    }

    public String body() {
        return body;
    }

    public String referenceNumber() {
        return referenceNumber;
    }

    public String status() {
        return status;
    }

    public boolean urgent() {
        return urgent;
    }

    public boolean confidential() {
        return confidential;
    }

    public boolean locked() {
        return locked;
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

    public Instant submittedAt() {
        return submittedAt;
    }

    public String submittedAtEthiopian() {
        return submittedAtEthiopian;
    }

    public Instant approvedAt() {
        return approvedAt;
    }

    public String approvedAtEthiopian() {
        return approvedAtEthiopian;
    }

    public Instant dispatchedAt() {
        return dispatchedAt;
    }

    public String dispatchedAtEthiopian() {
        return dispatchedAtEthiopian;
    }
}
