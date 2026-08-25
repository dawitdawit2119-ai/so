package com.seradesk.reservations.application;

import com.seradesk.reservations.application.port.BookableResourceRepositoryPort;
import com.seradesk.reservations.application.port.BookingRepositoryPort;
import com.seradesk.reservations.domain.BookableResource;
import com.seradesk.reservations.domain.Booking;
import com.seradesk.reservations.domain.event.ReservationEvents;
import com.seradesk.identity.OrgDirectoryApi;
import com.seradesk.core.context.RequestContext;
import com.seradesk.core.context.RequestContextHolder;
import com.seradesk.core.error.ForbiddenException;
import com.seradesk.core.error.InvalidRequestException;
import com.seradesk.core.error.NotFoundException;
import com.seradesk.core.outbox.TransactionalOutboxPublisher;
import com.seradesk.core.schema.SchemaRegistry;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Service
public class BookingService {

    public static final String SCHEMA_ENTITY = "booking";

    private final BookingRepositoryPort bookings;
    private final BookableResourceRepositoryPort resources;
    private final SchemaRegistry schemaRegistry;
    private final OrgDirectoryApi people;
    private final TransactionalOutboxPublisher outbox;

    public BookingService(BookingRepositoryPort bookings, BookableResourceRepositoryPort resources,
                          SchemaRegistry schemaRegistry, OrgDirectoryApi people,
                          TransactionalOutboxPublisher outbox) {
        this.bookings = bookings;
        this.resources = resources;
        this.schemaRegistry = schemaRegistry;
        this.people = people;
        this.outbox = outbox;
    }

    @Transactional
    public Booking book(String resourceId, Instant startTime, Instant endTime, String purpose,
                        Map<String, Object> attributes) {
        RequestContext context = RequestContextHolder.required();
        String actorId = requireActor(context);

        BookableResource resource = resources.findById(context.tenantId(), resourceId)
                .orElseThrow(() -> NotFoundException.of("resource", resourceId));
        if (!resource.active()) {
            throw new InvalidRequestException("resource_not_active",
                    "Resource '" + resource.name() + "' is not currently bookable");
        }
        Map<String, Object> validated = schemaRegistry.validated(context.tenantId(), SCHEMA_ENTITY, attributes);

        // Overlap safety is the DB's job: the GIST exclusion constraint rejects a
        // conflicting insert atomically, and the adapter translates it to a 409.
        Booking booking = bookings.save(Booking.confirm(context.tenantId(), resourceId, actorId,
                startTime, endTime, purpose, validated));
        outbox.stage(ReservationEvents.BookingConfirmed.NAME, "Booking", booking.id(),
                new ReservationEvents.BookingConfirmed(booking.id(), resourceId, actorId, startTime, endTime));
        return booking;
    }

    @Transactional
    public Booking cancel(String bookingId) {
        RequestContext context = RequestContextHolder.required();
        String actorId = requireActor(context);
        Booking booking = bookings.findById(context.tenantId(), bookingId)
                .orElseThrow(() -> NotFoundException.of("booking", bookingId));
        if (!booking.bookedByActorId().equals(actorId)) {
            throw new ForbiddenException("only_booker_can_cancel",
                    "Only the actor who made this booking may cancel it");
        }
        booking.cancel();
        Booking saved = bookings.save(booking);
        outbox.stage(ReservationEvents.BookingCancelled.NAME, "Booking", bookingId,
                new ReservationEvents.BookingCancelled(bookingId, booking.resourceId()));
        return saved;
    }

    @Transactional(readOnly = true)
    public List<Booking> resourceSchedule(String resourceId) {
        String tenantId = RequestContextHolder.required().tenantId();
        resources.findById(tenantId, resourceId)
                .orElseThrow(() -> NotFoundException.of("resource", resourceId));
        return bookings.findByResource(tenantId, resourceId);
    }

    @Transactional(readOnly = true)
    public List<Booking> myBookings() {
        RequestContext context = RequestContextHolder.required();
        return bookings.findByActor(context.tenantId(), requireActor(context));
    }

    private String requireActor(RequestContext context) {
        String actorId = context.employeePositionId();
        if (actorId == null) {
            throw new InvalidRequestException("current_position_header_required",
                    "The " + RequestContext.HEADER_POSITION_ID + " header is required for bookings");
        }
        people.findActor(actorId)
                .filter(a -> a.active())
                .orElseThrow(() -> new InvalidRequestException("actor_not_active",
                        "The acting position assignment/delegation is not active"));
        return actorId;
    }
}
