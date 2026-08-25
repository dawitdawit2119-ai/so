package com.seradesk.identity.adapter.persistence;

import com.seradesk.identity.application.port.PositionDelegationRepositoryPort;
import com.seradesk.identity.domain.PositionDelegation;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
class PositionDelegationRepositoryAdapter implements PositionDelegationRepositoryPort {

    private final PositionDelegationJpaRepository repository;

    PositionDelegationRepositoryAdapter(PositionDelegationJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public PositionDelegation save(PositionDelegation delegation) {
        return repository.save(PositionDelegationEntity.fromDomain(delegation)).toDomain();
    }

    @Override
    public Optional<PositionDelegation> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(PositionDelegationEntity::toDomain);
    }

    @Override
    public Optional<PositionDelegation> findById(String id) {
        return repository.findById(id).map(PositionDelegationEntity::toDomain);
    }

    @Override
    public List<PositionDelegation> findOpenByPosition(String tenantId, String positionId) {
        return repository.findByTenantIdAndPositionIdAndStatusIn(tenantId, positionId,
                        List.of(PositionDelegation.STATUS_PENDING, PositionDelegation.STATUS_ACTIVE)).stream()
                .map(PositionDelegationEntity::toDomain).toList();
    }

    @Override
    public List<PositionDelegation> findByDelegateEmployee(String tenantId, String delegateEmployeeId) {
        return repository.findByTenantIdAndDelegateEmployeeId(tenantId, delegateEmployeeId).stream()
                .map(PositionDelegationEntity::toDomain).toList();
    }

    @Override
    public List<PositionDelegation> findByDelegatorAssignment(String tenantId, String delegatorAssignmentId) {
        return repository.findByTenantIdAndDelegatorAssignmentId(tenantId, delegatorAssignmentId).stream()
                .map(PositionDelegationEntity::toDomain).toList();
    }
}
