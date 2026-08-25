package com.seradesk.identity.adapter.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserAccountJpaRepository extends JpaRepository<UserAccountEntity, String> {

    Optional<UserAccountEntity> findByTenantIdAndId(String tenantId, String id);

    Optional<UserAccountEntity> findByTenantIdAndEmail(String tenantId, String email);

    Optional<UserAccountEntity> findByTenantIdAndEmployeeId(String tenantId, String employeeId);

    boolean existsByTenantId(String tenantId);
}
