package com.seradesk.identity.adapter.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface PositionDelegationJpaRepository extends JpaRepository<PositionDelegationEntity, String> {

    Optional<PositionDelegationEntity> findByTenantIdAndId(String tenantId, String id);

    List<PositionDelegationEntity> findByTenantIdAndPositionIdAndStatusIn(String tenantId, String positionId,
                                                                          Collection<String> statuses);

    List<PositionDelegationEntity> findByTenantIdAndDelegateEmployeeId(String tenantId, String delegateEmployeeId);

    List<PositionDelegationEntity> findByTenantIdAndDelegatorAssignmentId(String tenantId,
                                                                          String delegatorAssignmentId);
}
