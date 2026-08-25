package com.smartoffice.record.domain;

import com.smartoffice.kernel.error.ConflictException;
import com.smartoffice.kernel.error.InvalidRequestException;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.UUID;

/**
 * A dispatched letter delivered to one recipient position — the "incoming"
 * side of correspondence. Deliveries form a tree: a recipient can reassign the
 * letter down their reporting line, creating a child delivery.
 *
 * The channel says why the recipient got it: for ACTION, as CC, or FYI
 * (for-your-reference). Channels are open string codes.
 */
public class LetterDelivery {

    public static final String CHANNEL_ACTION = "ACTION";
    public static final String CHANNEL_CC = "CC";
    public static final String CHANNEL_FYI = "FYI";

    public static final String STATUS_PENDING = "PENDING";
    public static final String STATUS_SEEN = "SEEN";
    public static final String STATUS_ACCEPTED = "ACCEPTED";
    public static final String STATUS_REJECTED = "REJECTED";

    private final String id;
    private final String tenantId;
    private final String letterId;
    private final String recipientPositionId;
    /** Who sent it here: the dispatcher, or the reassigning recipient. */
    private final String assignerActorId;
    private final String parentDeliveryId;
    private final String channel;
    private String status;
    private String remark;
    private final Instant createdAt;
    private final String createdAtEthiopian;
    private Instant respondedAt;
    private Instant updatedAt;

    public static LetterDelivery deliver(String tenantId, String letterId, String recipientPositionId,
                                         String assignerActorId, String parentDeliveryId, String channel) {
        if (channel == null || channel.isBlank()) {
            throw new InvalidRequestException("delivery_channel_required", "A delivery channel is required");
        }
        Instant now = Instant.now();
        return new LetterDelivery(UUID.randomUUID().toString(), tenantId, letterId, recipientPositionId,
                assignerActorId, parentDeliveryId, channel, STATUS_PENDING, null, now,
                EthiopianDate.of(LocalDate.now(ZoneId.of("Africa/Addis_Ababa"))).format(), null, now);
    }

    public LetterDelivery(String id, String tenantId, String letterId, String recipientPositionId,
                          String assignerActorId, String parentDeliveryId, String channel, String status,
                          String remark, Instant createdAt, String createdAtEthiopian,
                          Instant respondedAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.letterId = letterId;
        this.recipientPositionId = recipientPositionId;
        this.assignerActorId = assignerActorId;
        this.parentDeliveryId = parentDeliveryId;
        this.channel = channel;
        this.status = status;
        this.remark = remark;
        this.createdAt = createdAt;
        this.createdAtEthiopian = createdAtEthiopian;
        this.respondedAt = respondedAt;
        this.updatedAt = updatedAt;
    }

    public void markSeen() {
        if (STATUS_PENDING.equals(status)) {
            this.status = STATUS_SEEN;
            touch();
        }
    }

    public void accept(String remark) {
        requireOpen();
        this.status = STATUS_ACCEPTED;
        this.remark = remark;
        this.respondedAt = Instant.now();
        touch();
    }

    public void reject(String remark) {
        requireOpen();
        if (remark == null || remark.isBlank()) {
            throw new InvalidRequestException("rejection_remark_required",
                    "Rejecting a delivery requires a remark explaining why");
        }
        this.status = STATUS_REJECTED;
        this.remark = remark;
        this.respondedAt = Instant.now();
        touch();
    }

    public boolean isOpen() {
        return STATUS_PENDING.equals(status) || STATUS_SEEN.equals(status);
    }

    private void requireOpen() {
        if (!isOpen()) {
            throw new ConflictException("delivery_already_responded",
                    "This delivery was already responded to (status: " + status + ")");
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

    public String recipientPositionId() {
        return recipientPositionId;
    }

    public String assignerActorId() {
        return assignerActorId;
    }

    public String parentDeliveryId() {
        return parentDeliveryId;
    }

    public String channel() {
        return channel;
    }

    public String status() {
        return status;
    }

    public String remark() {
        return remark;
    }

    public Instant createdAt() {
        return createdAt;
    }

    public String createdAtEthiopian() {
        return createdAtEthiopian;
    }

    public Instant respondedAt() {
        return respondedAt;
    }

    public Instant updatedAt() {
        return updatedAt;
    }
}
