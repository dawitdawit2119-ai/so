package com.seradesk.identity.adapter.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface RoleJpaRepository extends JpaRepository<RoleEntity, String> {

    Optional<RoleEntity> findByTenantIdAndId(String tenantId, String id);

    Optional<RoleEntity> findByTenantIdAndName(String tenantId, String name);

    List<RoleEntity> findByTenantIdOrderByName(String tenantId);

    List<RoleEntity> findByTenantIdAndIdIn(String tenantId, Collection<String> ids);
}
