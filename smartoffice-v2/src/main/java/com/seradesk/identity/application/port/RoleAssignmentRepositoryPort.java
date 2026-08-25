package com.seradesk.identity.application.port;

import com.seradesk.identity.domain.RoleAssignment;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface RoleAssignmentRepositoryPort {

    RoleAssignment save(RoleAssignment assignment);

    Optional<RoleAssignment> findById(String tenantId, String id);

    void delete(String tenantId, String id);

    /** All assignments whose subject id is in the given set (employee + position ids). */
    List<RoleAssignment> findBySubjectIds(String tenantId, Collection<String> subjectIds);

    List<RoleAssignment> findByRole(String tenantId, String roleId);
}
