package com.seradesk.identity.application.port;

import com.seradesk.identity.domain.Department;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface DepartmentRepositoryPort {

    Department save(Department department);

    Optional<Department> findById(String tenantId, String id);

    List<Department> findByOrganization(String tenantId, String organizationId);

    List<Department> findByIds(String tenantId, Collection<String> ids);
}
