package com.seradesk.reservations.adapter.persistence;

import com.seradesk.reservations.domain.Booking;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.Map;

@Entity
@Table(name = "bookings", schema = "reservations")
public class BookingEntity {

    @Id
    @Column(name = "id", length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "resource_id", nullable = false, length = 64)
    private String resourceId;

    @Column(name = "booked_by_actor_id", nullable = false, length = 64)
    private String bookedByActorId;

    @Column(name = "start_time", nullable = false)
    private Instant startTime;

    @Column(name = "end_time", nullable = false)
    private Instant endTime;

    @Column(name = "status", nullable = false, length = 32)
    private String status;

    @Column(name = "purpose")
    private String purpose;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "attributes", nullable = false, columnDefinition = "jsonb")
    private Map<String, Object> attributes;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected BookingEntity() {
        // JPA
    }

    static BookingEntity fromDomain(Booking booking) {
        BookingEntity entity = new BookingEntity();
        entity.id = booking.id();
        entity.tenantId = booking.tenantId();
        entity.resourceId = booking.resourceId();
        entity.bookedByActorId = booking.bookedByActorId();
        entity.startTime = booking.startTime();
        entity.endTime = booking.endTime();
        entity.status = booking.status();
        entity.purpose = booking.purpose();
        entity.attributes = booking.attributes();
        entity.createdAt = booking.createdAt();
        entity.updatedAt = booking.updatedAt();
        return entity;
    }

    Booking toDomain() {
        return new Booking(id, tenantId, resourceId, bookedByActorId, startTime, endTime, status,
                purpose, attributes, createdAt, updatedAt);
    }
}
