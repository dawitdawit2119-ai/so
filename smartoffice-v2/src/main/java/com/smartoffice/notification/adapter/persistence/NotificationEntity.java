package com.smartoffice.notification.adapter.persistence;

import com.smartoffice.notification.domain.Notification;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;

@Entity
@Table(name = "notifications", schema = "notification")
public class NotificationEntity {

    @Id
    @Column(name = "id", length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "recipient_position_id", length = 64)
    private String recipientPositionId;

    @Column(name = "event_name", nullable = false, length = 128)
    private String eventName;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "payload", nullable = false, columnDefinition = "jsonb")
    private String payloadJson;

    @Column(name = "is_read", nullable = false)
    private boolean read;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected NotificationEntity() {
        // JPA
    }

    static NotificationEntity fromDomain(Notification notification) {
        NotificationEntity entity = new NotificationEntity();
        entity.id = notification.id();
        entity.tenantId = notification.tenantId();
        entity.recipientPositionId = notification.recipientPositionId();
        entity.eventName = notification.eventName();
        entity.payloadJson = notification.payloadJson();
        entity.read = notification.read();
        entity.createdAt = notification.createdAt();
        return entity;
    }

    Notification toDomain() {
        return new Notification(id, tenantId, recipientPositionId, eventName, payloadJson, read, createdAt);
    }
}
