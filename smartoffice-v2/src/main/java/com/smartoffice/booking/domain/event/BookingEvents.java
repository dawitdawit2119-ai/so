package com.smartoffice.booking.domain.event;

import java.time.Instant;

/** Domain events the Booking context publishes through the transactional outbox. */
public final class BookingEvents {

    private BookingEvents() {
    }

    public record BookingConfirmed(String bookingId, String resourceId, String bookedByActorId,
                                   Instant startTime, Instant endTime) {
        public static final String NAME = "booking.confirmed";
    }

    public record BookingCancelled(String bookingId, String resourceId) {
        public static final String NAME = "booking.cancelled";
    }
}
