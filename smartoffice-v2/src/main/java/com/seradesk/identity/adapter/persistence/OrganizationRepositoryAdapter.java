package com.seradesk.identity.adapter.persistence;

import com.seradesk.identity.application.port.OrganizationRepositoryPort;
import com.seradesk.identity.domain.Organization;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
class OrganizationRepositoryAdapter implements OrganizationRepositoryPort {

    private final OrganizationJpaRepository repository;

    OrganizationRepositoryAdapter(OrganizationJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public Organization save(Organization organization) {
        return repository.save(OrganizationEntity.fromDomain(organization)).toDomain();
    }

    @Override
    public Optional<Organization> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(OrganizationEntity::toDomain);
    }

    @Override
    public List<Organization> findAll(String tenantId) {
        return repository.findByTenantIdOrderByName(tenantId).stream()
                .map(OrganizationEntity::toDomain).toList();
    }

    @Override
    public boolean existsByName(String tenantId, String name) {
        return repository.existsByTenantIdAndName(tenantId, name);
    }
}
