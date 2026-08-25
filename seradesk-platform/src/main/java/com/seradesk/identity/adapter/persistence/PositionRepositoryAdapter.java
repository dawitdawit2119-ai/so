package com.seradesk.identity.adapter.persistence;

import com.seradesk.identity.application.port.PositionRepositoryPort;
import com.seradesk.identity.domain.Position;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
class PositionRepositoryAdapter implements PositionRepositoryPort {

    private final PositionJpaRepository repository;

    PositionRepositoryAdapter(PositionJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public Position save(Position position) {
        return repository.save(PositionEntity.fromDomain(position)).toDomain();
    }

    @Override
    public Optional<Position> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(PositionEntity::toDomain);
    }

    @Override
    public Optional<Position> findById(String id) {
        return repository.findById(id).map(PositionEntity::toDomain);
    }

    @Override
    public List<Position> findByDepartment(String tenantId, String departmentId) {
        return repository.findByTenantIdAndDepartmentIdOrderByTitle(tenantId, departmentId).stream()
                .map(PositionEntity::toDomain).toList();
    }

    @Override
    public List<Position> findDirectReports(String tenantId, String positionId) {
        return repository.findByTenantIdAndReportsToPositionId(tenantId, positionId).stream()
                .map(PositionEntity::toDomain).toList();
    }
}
