package com.seradesk.reservations.application.port;

import com.seradesk.reservations.domain.Booking;

import java.util.List;
import java.util.Optional;

public interface BookingRepositoryPort {

    /**
     * Persists the booking. Implementations MUST translate the database's
     * overlap-exclusion violation into
     * {@code ConflictException(booking_time_conflict)}.
     */
    Booking save(Booking booking);

    Optional<Booking> findById(String tenantId, String id);

    List<Booking> findByResource(String tenantId, String resourceId);

    List<Booking> findByActor(String tenantId, String bookedByActorId);
}
