package com.smartoffice.booking.domain;

import com.smartoffice.kernel.error.ConflictException;
import com.smartoffice.kernel.error.InvalidRequestException;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

/**
 * A reservation of a resource for a time slot. Overlap with other open
 * bookings of the same resource is rejected by the database's exclusion
 * constraint — the application never needs a check-then-insert race.
 */
public class Booking {

    public static final String STATUS_CONFIRMED = "CONFIRMED";
    public static final String STATUS_CANCELLED = "CANCELLED";

    private final String id;
    private final String tenantId;
    private final String resourceId;
    private final String bookedByActorId;
    private final Instant startTime;
    private final Instant endTime;
    private String status;
    private String purpose;
    private Map<String, Object> attributes;
    private final Instant createdAt;
    private Instant updatedAt;

    public static Booking confirm(String tenantId, String resourceId, String bookedByActorId,
                                  Instant startTime, Instant endTime, String purpose,
                                  Map<String, Object> attributes) {
        if (startTime == null || endTime == null) {
            throw new InvalidRequestException("booking_period_required",
                    "A booking requires both a start and an end time");
        }
        if (!startTime.isBefore(endTime)) {
            throw new InvalidRequestException("start_time_must_be_before_end_time",
                    "Booking start must be before its end");
        }
        if (endTime.isBefore(Instant.now())) {
            throw new InvalidRequestException("booking_in_the_past", "The booking period is in the past");
        }
        return new Booking(UUID.randomUUID().toString(), tenantId, resourceId, bookedByActorId,
                startTime, endTime, STATUS_CONFIRMED, purpose, attributes, Instant.now(), Instant.now());
    }

    public Booking(String id, String tenantId, String resourceId, String bookedByActorId,
                   Instant startTime, Instant endTime, String status, String purpose,
                   Map<String, Object> attributes, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.resourceId = resourceId;
        this.bookedByActorId = bookedByActorId;
        this.startTime = startTime;
        this.endTime = endTime;
        this.status = status;
        this.purpose = purpose;
        this.attributes = attributes == null ? new LinkedHashMap<>() : new LinkedHashMap<>(attributes);
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public void cancel() {
        if (STATUS_CANCELLED.equals(status)) {
            throw new ConflictException("booking_already_cancelled", "Booking is already cancelled");
        }
        this.status = STATUS_CANCELLED;
        this.updatedAt = Instant.now();
    }

    public boolean isOpen() {
        return STATUS_CONFIRMED.equals(status);
    }

    public String id() {
        return id;
    }

    public String tenantId() {
        return tenantId;
    }

    public String resourceId() {
        return resourceId;
    }

    public String bookedByActorId() {
        return bookedByActorId;
    }

    public Instant startTime() {
        return startTime;
    }

    public Instant endTime() {
        return endTime;
    }

    public String status() {
        return status;
    }

    public String purpose() {
        return purpose;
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
