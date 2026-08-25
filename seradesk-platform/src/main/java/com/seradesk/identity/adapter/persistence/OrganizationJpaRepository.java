package com.seradesk.identity.adapter.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrganizationJpaRepository extends JpaRepository<OrganizationEntity, String> {

    Optional<OrganizationEntity> findByTenantIdAndId(String tenantId, String id);

    List<OrganizationEntity> findByTenantIdOrderByName(String tenantId);

    boolean existsByTenantIdAndName(String tenantId, String name);
}
