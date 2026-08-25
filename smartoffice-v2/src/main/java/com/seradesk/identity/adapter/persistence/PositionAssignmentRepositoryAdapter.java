package com.seradesk.identity.adapter.persistence;

import com.seradesk.identity.application.port.PositionAssignmentRepositoryPort;
import com.seradesk.identity.domain.PositionAssignment;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
class PositionAssignmentRepositoryAdapter implements PositionAssignmentRepositoryPort {

    private final PositionAssignmentJpaRepository repository;

    PositionAssignmentRepositoryAdapter(PositionAssignmentJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public PositionAssignment save(PositionAssignment assignment) {
        return repository.save(PositionAssignmentEntity.fromDomain(assignment)).toDomain();
    }

    @Override
    public Optional<PositionAssignment> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(PositionAssignmentEntity::toDomain);
    }

    @Override
    public Optional<PositionAssignment> findById(String id) {
        return repository.findById(id).map(PositionAssignmentEntity::toDomain);
    }

    @Override
    public List<PositionAssignment> findActiveByEmployee(String tenantId, String employeeId) {
        return repository.findByTenantIdAndEmployeeIdAndStatus(tenantId, employeeId,
                        PositionAssignment.STATUS_ACTIVE).stream()
                .map(PositionAssignmentEntity::toDomain).toList();
    }

    @Override
    public List<PositionAssignment> findActiveByPosition(String tenantId, String positionId) {
        return repository.findByTenantIdAndPositionIdAndStatus(tenantId, positionId,
                        PositionAssignment.STATUS_ACTIVE).stream()
                .map(PositionAssignmentEntity::toDomain).toList();
    }
}
