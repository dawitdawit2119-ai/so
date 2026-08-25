package com.seradesk.identity.adapter.persistence;

import com.seradesk.identity.application.port.UserAccountRepositoryPort;
import com.seradesk.identity.domain.UserAccount;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
class UserAccountRepositoryAdapter implements UserAccountRepositoryPort {

    private final UserAccountJpaRepository repository;

    UserAccountRepositoryAdapter(UserAccountJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public UserAccount save(UserAccount account) {
        return repository.save(UserAccountEntity.fromDomain(account)).toDomain();
    }

    @Override
    public Optional<UserAccount> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(UserAccountEntity::toDomain);
    }

    @Override
    public Optional<UserAccount> findByEmail(String tenantId, String email) {
        return repository.findByTenantIdAndEmail(tenantId, email).map(UserAccountEntity::toDomain);
    }

    @Override
    public Optional<UserAccount> findByEmployeeId(String tenantId, String employeeId) {
        return repository.findByTenantIdAndEmployeeId(tenantId, employeeId).map(UserAccountEntity::toDomain);
    }

    @Override
    public boolean existsAny(String tenantId) {
        return repository.existsByTenantId(tenantId);
    }
}
