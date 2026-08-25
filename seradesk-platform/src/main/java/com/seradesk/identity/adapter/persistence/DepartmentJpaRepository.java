package com.seradesk.identity.adapter.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface DepartmentJpaRepository extends JpaRepository<DepartmentEntity, String> {

    Optional<DepartmentEntity> findByTenantIdAndId(String tenantId, String id);

    List<DepartmentEntity> findByTenantIdAndOrganizationIdOrderByName(String tenantId, String organizationId);

    List<DepartmentEntity> findByTenantIdAndIdIn(String tenantId, Collection<String> ids);
}
