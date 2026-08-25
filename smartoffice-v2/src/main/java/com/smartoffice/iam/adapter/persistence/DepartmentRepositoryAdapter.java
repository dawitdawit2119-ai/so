package com.smartoffice.iam.adapter.persistence;

import com.smartoffice.iam.application.port.DepartmentRepositoryPort;
import com.smartoffice.iam.domain.Department;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Component
class DepartmentRepositoryAdapter implements DepartmentRepositoryPort {

    private final DepartmentJpaRepository repository;

    DepartmentRepositoryAdapter(DepartmentJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public Department save(Department department) {
        return repository.save(DepartmentEntity.fromDomain(department)).toDomain();
    }

    @Override
    public Optional<Department> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(DepartmentEntity::toDomain);
    }

    @Override
    public List<Department> findByOrganization(String tenantId, String organizationId) {
        return repository.findByTenantIdAndOrganizationIdOrderByName(tenantId, organizationId).stream()
                .map(DepartmentEntity::toDomain).toList();
    }

    @Override
    public List<Department> findByIds(String tenantId, Collection<String> ids) {
        return repository.findByTenantIdAndIdIn(tenantId, ids).stream()
                .map(DepartmentEntity::toDomain).toList();
    }
}
