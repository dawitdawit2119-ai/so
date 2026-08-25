package com.smartoffice.record.adapter.persistence;

import com.smartoffice.record.domain.OfficialLetter;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.Map;

@Entity
@Table(name = "letters", schema = "record")
public class OfficialLetterEntity {

    @Id
    @Column(name = "id", length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "department_id", nullable = false, length = 64)
    private String departmentId;

    @Column(name = "author_actor_id", nullable = false, length = 64)
    private String authorActorId;

    @Column(name = "author_position_id", nullable = false, length = 64)
    private String authorPositionId;

    @Column(name = "letter_type", nullable = false, length = 64)
    private String letterType;

    @Column(name = "subject")
    private String subject;

    @Column(name = "body", columnDefinition = "text")
    private String body;

    @Column(name = "reference_number", length = 128)
    private String referenceNumber;

    @Column(name = "status", nullable = false, length = 40)
    private String status;

    @Column(name = "is_urgent", nullable = false)
    private boolean urgent;

    @Column(name = "is_confidential", nullable = false)
    private boolean confidential;

    @Column(name = "is_locked", nullable = false)
    private boolean locked;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "attributes", nullable = false, columnDefinition = "jsonb")
    private Map<String, Object> attributes;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "submitted_at")
    private Instant submittedAt;

    @Column(name = "submitted_at_ethiopian", length = 64)
    private String submittedAtEthiopian;

    @Column(name = "approved_at")
    private Instant approvedAt;

    @Column(name = "approved_at_ethiopian", length = 64)
    private String approvedAtEthiopian;

    @Column(name = "dispatched_at")
    private Instant dispatchedAt;

    @Column(name = "dispatched_at_ethiopian", length = 64)
    private String dispatchedAtEthiopian;

    protected OfficialLetterEntity() {
        // JPA
    }

    static OfficialLetterEntity fromDomain(OfficialLetter letter) {
        OfficialLetterEntity entity = new OfficialLetterEntity();
        entity.id = letter.id();
        entity.tenantId = letter.tenantId();
        entity.departmentId = letter.departmentId();
        entity.authorActorId = letter.authorActorId();
        entity.authorPositionId = letter.authorPositionId();
        entity.letterType = letter.letterType();
        entity.subject = letter.subject();
        entity.body = letter.body();
        entity.referenceNumber = letter.referenceNumber();
        entity.status = letter.status();
        entity.urgent = letter.urgent();
        entity.confidential = letter.confidential();
        entity.locked = letter.locked();
        entity.attributes = letter.attributes();
        entity.createdAt = letter.createdAt();
        entity.updatedAt = letter.updatedAt();
        entity.submittedAt = letter.submittedAt();
        entity.submittedAtEthiopian = letter.submittedAtEthiopian();
        entity.approvedAt = letter.approvedAt();
        entity.approvedAtEthiopian = letter.approvedAtEthiopian();
        entity.dispatchedAt = letter.dispatchedAt();
        entity.dispatchedAtEthiopian = letter.dispatchedAtEthiopian();
        return entity;
    }

    OfficialLetter toDomain() {
        return new OfficialLetter(id, tenantId, departmentId, authorActorId, authorPositionId, letterType,
                subject, body, referenceNumber, status, urgent, confidential, locked, attributes,
                createdAt, updatedAt, submittedAt, submittedAtEthiopian,
                approvedAt, approvedAtEthiopian, dispatchedAt, dispatchedAtEthiopian);
    }
}
