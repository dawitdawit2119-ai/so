package com.seradesk.identity.adapter.persistence;

import com.seradesk.identity.application.port.RoleAssignmentRepositoryPort;
import com.seradesk.identity.domain.RoleAssignment;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Component
class RoleAssignmentRepositoryAdapter implements RoleAssignmentRepositoryPort {

    private final RoleAssignmentJpaRepository repository;

    RoleAssignmentRepositoryAdapter(RoleAssignmentJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public RoleAssignment save(RoleAssignment assignment) {
        return repository.save(RoleAssignmentEntity.fromDomain(assignment)).toDomain();
    }

    @Override
    public Optional<RoleAssignment> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(RoleAssignmentEntity::toDomain);
    }

    @Override
    public void delete(String tenantId, String id) {
        repository.findByTenantIdAndId(tenantId, id).ifPresent(repository::delete);
    }

    @Override
    public List<RoleAssignment> findBySubjectIds(String tenantId, Collection<String> subjectIds) {
        if (subjectIds.isEmpty()) {
            return List.of();
        }
        return repository.findByTenantIdAndSubjectIdIn(tenantId, subjectIds).stream()
                .map(RoleAssignmentEntity::toDomain).toList();
    }

    @Override
    public List<RoleAssignment> findByRole(String tenantId, String roleId) {
        return repository.findByTenantIdAndRoleId(tenantId, roleId).stream()
                .map(RoleAssignmentEntity::toDomain).toList();
    }
}
