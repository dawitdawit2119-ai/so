package com.smartoffice.record.adapter.persistence;

import com.smartoffice.record.domain.LetterDelivery;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "letter_deliveries", schema = "record")
public class LetterDeliveryEntity {

    @Id
    @Column(name = "id", length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "letter_id", nullable = false, length = 64)
    private String letterId;

    @Column(name = "recipient_position_id", nullable = false, length = 64)
    private String recipientPositionId;

    @Column(name = "assigner_actor_id", length = 64)
    private String assignerActorId;

    @Column(name = "parent_delivery_id", length = 64)
    private String parentDeliveryId;

    @Column(name = "channel", nullable = false, length = 32)
    private String channel;

    @Column(name = "status", nullable = false, length = 32)
    private String status;

    @Column(name = "remark", columnDefinition = "text")
    private String remark;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "created_at_ethiopian", length = 64)
    private String createdAtEthiopian;

    @Column(name = "responded_at")
    private Instant respondedAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected LetterDeliveryEntity() {
        // JPA
    }

    static LetterDeliveryEntity fromDomain(LetterDelivery delivery) {
        LetterDeliveryEntity entity = new LetterDeliveryEntity();
        entity.id = delivery.id();
        entity.tenantId = delivery.tenantId();
        entity.letterId = delivery.letterId();
        entity.recipientPositionId = delivery.recipientPositionId();
        entity.assignerActorId = delivery.assignerActorId();
        entity.parentDeliveryId = delivery.parentDeliveryId();
        entity.channel = delivery.channel();
        entity.status = delivery.status();
        entity.remark = delivery.remark();
        entity.createdAt = delivery.createdAt();
        entity.createdAtEthiopian = delivery.createdAtEthiopian();
        entity.respondedAt = delivery.respondedAt();
        entity.updatedAt = delivery.updatedAt();
        return entity;
    }

    LetterDelivery toDomain() {
        return new LetterDelivery(id, tenantId, letterId, recipientPositionId, assignerActorId,
                parentDeliveryId, channel, status, remark, createdAt, createdAtEthiopian,
                respondedAt, updatedAt);
    }
}
