package com.seradesk.identity.adapter.persistence;

import com.seradesk.identity.application.port.RoleRepositoryPort;
import com.seradesk.identity.domain.Role;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Component
class RoleRepositoryAdapter implements RoleRepositoryPort {

    private final RoleJpaRepository repository;

    RoleRepositoryAdapter(RoleJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public Role save(Role role) {
        return repository.save(RoleEntity.fromDomain(role)).toDomain();
    }

    @Override
    public Optional<Role> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(RoleEntity::toDomain);
    }

    @Override
    public Optional<Role> findByName(String tenantId, String name) {
        return repository.findByTenantIdAndName(tenantId, name).map(RoleEntity::toDomain);
    }

    @Override
    public List<Role> findAll(String tenantId) {
        return repository.findByTenantIdOrderByName(tenantId).stream().map(RoleEntity::toDomain).toList();
    }

    @Override
    public List<Role> findByIds(String tenantId, Collection<String> ids) {
        return repository.findByTenantIdAndIdIn(tenantId, ids).stream().map(RoleEntity::toDomain).toList();
    }
}
