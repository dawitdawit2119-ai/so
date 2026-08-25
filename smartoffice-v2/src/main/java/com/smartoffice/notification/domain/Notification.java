package com.smartoffice.notification.domain;

import java.time.Instant;
import java.util.UUID;

/**
 * A stored in-app notification, produced from platform domain events. When
 * {@code recipientPositionId} is null the notification is tenant-wide.
 */
public class Notification {

    private final String id;
    private final String tenantId;
    private final String recipientPositionId;
    private final String eventName;
    private final String payloadJson;
    private boolean read;
    private final Instant createdAt;

    public static Notification of(String tenantId, String recipientPositionId, String eventName,
                                  String payloadJson) {
        return new Notification(UUID.randomUUID().toString(), tenantId, recipientPositionId,
                eventName, payloadJson, false, Instant.now());
    }

    public Notification(String id, String tenantId, String recipientPositionId, String eventName,
                        String payloadJson, boolean read, Instant createdAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.recipientPositionId = recipientPositionId;
        this.eventName = eventName;
        this.payloadJson = payloadJson;
        this.read = read;
        this.createdAt = createdAt;
    }

    public void markRead() {
        this.read = true;
    }

    public String id() {
        return id;
    }

    public String tenantId() {
        return tenantId;
    }

    public String recipientPositionId() {
        return recipientPositionId;
    }

    public String eventName() {
        return eventName;
    }

    public String payloadJson() {
        return payloadJson;
    }

    public boolean read() {
        return read;
    }

    public Instant createdAt() {
        return createdAt;
    }
}
