package com.seradesk.identity.adapter.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface RoleAssignmentJpaRepository extends JpaRepository<RoleAssignmentEntity, String> {

    Optional<RoleAssignmentEntity> findByTenantIdAndId(String tenantId, String id);

    List<RoleAssignmentEntity> findByTenantIdAndSubjectIdIn(String tenantId, Collection<String> subjectIds);

    List<RoleAssignmentEntity> findByTenantIdAndRoleId(String tenantId, String roleId);
}
