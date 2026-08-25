package com.seradesk.identity.adapter.persistence;

import com.seradesk.identity.application.port.EmployeeRepositoryPort;
import com.seradesk.identity.domain.Employee;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
class EmployeeRepositoryAdapter implements EmployeeRepositoryPort {

    private final EmployeeJpaRepository repository;

    EmployeeRepositoryAdapter(EmployeeJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public Employee save(Employee employee) {
        return repository.save(EmployeeEntity.fromDomain(employee)).toDomain();
    }

    @Override
    public Optional<Employee> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(EmployeeEntity::toDomain);
    }

    @Override
    public List<Employee> findAll(String tenantId) {
        return repository.findByTenantIdOrderByDisplayName(tenantId).stream()
                .map(EmployeeEntity::toDomain).toList();
    }

    @Override
    public boolean existsByAttribute(String tenantId, String attributeName, String value) {
        return repository.existsByAttribute(tenantId, attributeName, value);
    }
}
