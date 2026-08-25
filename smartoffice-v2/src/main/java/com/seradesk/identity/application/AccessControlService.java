package com.seradesk.identity.application;

import com.seradesk.identity.AccessControlApi;
import com.seradesk.identity.application.port.PositionAssignmentRepositoryPort;
import com.seradesk.identity.application.port.PositionDelegationRepositoryPort;
import com.seradesk.identity.application.port.RoleAssignmentRepositoryPort;
import com.seradesk.identity.application.port.RoleRepositoryPort;
import com.seradesk.identity.domain.RoleAssignment;
import com.seradesk.core.context.RequestContextHolder;
import com.seradesk.core.error.ForbiddenException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Permission resolution: the effective permission set is the union of roles
 * granted to the employee personally and to the position the actor currently
 * holds (assignment or active delegation).
 */
@Service
@Transactional(readOnly = true)
public class AccessControlService implements AccessControlApi {

    private final RoleRepositoryPort roles;
    private final RoleAssignmentRepositoryPort roleAssignments;
    private final PositionAssignmentRepositoryPort positionAssignments;
    private final PositionDelegationRepositoryPort delegations;

    public AccessControlService(RoleRepositoryPort roles, RoleAssignmentRepositoryPort roleAssignments,
                                PositionAssignmentRepositoryPort positionAssignments,
                                PositionDelegationRepositoryPort delegations) {
        this.roles = roles;
        this.roleAssignments = roleAssignments;
        this.positionAssignments = positionAssignments;
        this.delegations = delegations;
    }

    @Override
    public boolean hasPermission(String employeeId, String actorId, String permissionKey) {
        if (employeeId == null) {
            return false;
        }
        String tenantId = RequestContextHolder.required().tenantId();

        Set<String> subjectIds = new HashSet<>();
        subjectIds.add(employeeId);
        if (actorId != null) {
            resolveActorPositionId(tenantId, actorId, employeeId).ifPresent(subjectIds::add);
        }

        List<RoleAssignment> assignments = roleAssignments.findBySubjectIds(tenantId, subjectIds);
        if (assignments.isEmpty()) {
            return false;
        }
        Set<String> roleIds = new HashSet<>();
        assignments.forEach(a -> roleIds.add(a.roleId()));
        return roles.findByIds(tenantId, roleIds).stream()
                .anyMatch(role -> role.allows(permissionKey));
    }

    @Override
    public void requirePermission(String employeeId, String actorId, String permissionKey) {
        if (!hasPermission(employeeId, actorId, permissionKey)) {
            throw new ForbiddenException("permission_required",
                    "This action requires the '" + permissionKey + "' permission");
        }
    }

    private java.util.Optional<String> resolveActorPositionId(String tenantId, String actorId,
                                                              String employeeId) {
        var assignment = positionAssignments.findById(tenantId, actorId)
                .filter(a -> a.employeeId().equals(employeeId) && a.isActive());
        if (assignment.isPresent()) {
            return assignment.map(a -> a.positionId());
        }
        return delegations.findById(tenantId, actorId)
                .filter(d -> d.delegateEmployeeId().equals(employeeId) && d.isActiveAt(Instant.now()))
                .map(d -> d.positionId());
    }
}
