package com.seradesk.reservations.adapter.persistence;

import com.seradesk.reservations.application.port.BookableResourceRepositoryPort;
import com.seradesk.reservations.application.port.BookingRepositoryPort;
import com.seradesk.reservations.domain.BookableResource;
import com.seradesk.reservations.domain.Booking;
import com.seradesk.core.error.ConflictException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Component;

import java.sql.SQLException;
import java.util.List;
import java.util.Optional;

@Component
class BookableResourceRepositoryAdapter implements BookableResourceRepositoryPort {

    private final BookableResourceJpaRepository repository;

    BookableResourceRepositoryAdapter(BookableResourceJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public BookableResource save(BookableResource resource) {
        return repository.save(BookableResourceEntity.fromDomain(resource)).toDomain();
    }

    @Override
    public Optional<BookableResource> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(BookableResourceEntity::toDomain);
    }

    @Override
    public List<BookableResource> findAll(String tenantId) {
        return repository.findByTenantIdOrderByName(tenantId).stream()
                .map(BookableResourceEntity::toDomain).toList();
    }
}

@Component
class BookingRepositoryAdapter implements BookingRepositoryPort {

    /** PostgreSQL SQLSTATE for exclusion-constraint violations. */
    private static final String EXCLUSION_VIOLATION = "23P01";

    private final BookingJpaRepository repository;

    BookingRepositoryAdapter(BookingJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public Booking save(Booking booking) {
        try {
            // Flush inside the adapter so the exclusion constraint fires HERE,
            // where it can be translated — not at commit where it can't.
            return repository.saveAndFlush(BookingEntity.fromDomain(booking)).toDomain();
        } catch (DataIntegrityViolationException e) {
            if (isExclusionViolation(e)) {
                throw new ConflictException("booking_time_conflict",
                        "The resource is already booked for an overlapping time slot");
            }
            throw e;
        }
    }

    private static boolean isExclusionViolation(Throwable e) {
        Throwable cause = e;
        while (cause != null) {
            if (cause instanceof SQLException sql && EXCLUSION_VIOLATION.equals(sql.getSQLState())) {
                return true;
            }
            cause = cause.getCause();
        }
        return false;
    }

    @Override
    public Optional<Booking> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(BookingEntity::toDomain);
    }

    @Override
    public List<Booking> findByResource(String tenantId, String resourceId) {
        return repository.findByTenantIdAndResourceIdOrderByStartTime(tenantId, resourceId).stream()
                .map(BookingEntity::toDomain).toList();
    }

    @Override
    public List<Booking> findByActor(String tenantId, String actorId) {
        return repository.findByTenantIdAndBookedByActorIdOrderByStartTimeDesc(tenantId, actorId).stream()
                .map(BookingEntity::toDomain).toList();
    }
}
