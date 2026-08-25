package com.seradesk.identity.adapter.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PositionJpaRepository extends JpaRepository<PositionEntity, String> {

    Optional<PositionEntity> findByTenantIdAndId(String tenantId, String id);

    List<PositionEntity> findByTenantIdAndDepartmentIdOrderByTitle(String tenantId, String departmentId);

    List<PositionEntity> findByTenantIdAndReportsToPositionId(String tenantId, String reportsToPositionId);
}
