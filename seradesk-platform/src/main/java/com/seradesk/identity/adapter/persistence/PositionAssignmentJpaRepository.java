package com.seradesk.identity.adapter.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PositionAssignmentJpaRepository extends JpaRepository<PositionAssignmentEntity, String> {

    Optional<PositionAssignmentEntity> findByTenantIdAndId(String tenantId, String id);

    List<PositionAssignmentEntity> findByTenantIdAndEmployeeIdAndStatus(String tenantId, String employeeId,
                                                                        String status);

    List<PositionAssignmentEntity> findByTenantIdAndPositionIdAndStatus(String tenantId, String positionId,
                                                                        String status);
}
