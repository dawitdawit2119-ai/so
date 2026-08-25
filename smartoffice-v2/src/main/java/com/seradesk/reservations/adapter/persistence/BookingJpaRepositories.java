package com.seradesk.reservations.adapter.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

interface BookableResourceJpaRepository extends JpaRepository<BookableResourceEntity, String> {

    Optional<BookableResourceEntity> findByTenantIdAndId(String tenantId, String id);

    List<BookableResourceEntity> findByTenantIdOrderByName(String tenantId);
}

interface BookingJpaRepository extends JpaRepository<BookingEntity, String> {

    Optional<BookingEntity> findByTenantIdAndId(String tenantId, String id);

    List<BookingEntity> findByTenantIdAndResourceIdOrderByStartTime(String tenantId, String resourceId);

    List<BookingEntity> findByTenantIdAndBookedByActorIdOrderByStartTimeDesc(String tenantId, String actorId);
}
