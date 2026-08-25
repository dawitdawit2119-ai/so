package com.seradesk.reservations.domain.event;

import java.time.Instant;

/** Domain events the Booking context publishes through the transactional outbox. */
public final class ReservationEvents {

    private ReservationEvents() {
    }

    public record BookingConfirmed(String bookingId, String resourceId, String bookedByActorId,
                                   Instant startTime, Instant endTime) {
        public static final String NAME = "reservations.confirmed";
    }

    public record BookingCancelled(String bookingId, String resourceId) {
        public static final String NAME = "reservations.cancelled";
    }
}
