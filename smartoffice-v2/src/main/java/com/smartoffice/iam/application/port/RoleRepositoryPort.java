package com.smartoffice.iam.application.port;

import com.smartoffice.iam.domain.Role;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface RoleRepositoryPort {

    Role save(Role role);

    Optional<Role> findById(String tenantId, String id);

    Optional<Role> findByName(String tenantId, String name);

    List<Role> findAll(String tenantId);

    List<Role> findByIds(String tenantId, Collection<String> ids);
}
