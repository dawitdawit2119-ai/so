package com.seradesk.identity.application;

import com.seradesk.identity.AccessControlApi;
import com.seradesk.identity.application.port.RoleAssignmentRepositoryPort;
import com.seradesk.identity.application.port.RoleRepositoryPort;
import com.seradesk.identity.domain.Role;
import com.seradesk.identity.domain.RoleAssignment;
import com.seradesk.core.context.RequestContext;
import com.seradesk.core.context.RequestContextHolder;
import com.seradesk.core.error.ConflictException;
import com.seradesk.core.error.NotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
public class RoleService {

    public static final String PERMISSION_MANAGE_ROLES = "identity.roles.manage";

    private final RoleRepositoryPort roles;
    private final RoleAssignmentRepositoryPort assignments;
    private final AccessControlApi accessControl;

    public RoleService(RoleRepositoryPort roles, RoleAssignmentRepositoryPort assignments,
                       AccessControlApi accessControl) {
        this.roles = roles;
        this.assignments = assignments;
        this.accessControl = accessControl;
    }

    @Transactional
    public Role create(String name, Set<String> permissions) {
        requireManage();
        String tenantId = RequestContextHolder.required().tenantId();
        if (roles.findByName(tenantId, name).isPresent()) {
            throw new ConflictException("role_name_already_exists",
                    "A role named '" + name + "' already exists");
        }
        return roles.save(Role.create(tenantId, name, permissions));
    }

    @Transactional(readOnly = true)
    public List<Role> list() {
        return roles.findAll(RequestContextHolder.required().tenantId());
    }

    @Transactional(readOnly = true)
    public Role get(String id) {
        return roles.findById(RequestContextHolder.required().tenantId(), id)
                .orElseThrow(() -> NotFoundException.of("role", id));
    }

    @Transactional
    public Role grantPermission(String roleId, String permission) {
        requireManage();
        Role role = get(roleId);
        role.grant(permission);
        return roles.save(role);
    }

    @Transactional
    public Role revokePermission(String roleId, String permission) {
        requireManage();
        Role role = get(roleId);
        role.revoke(permission);
        return roles.save(role);
    }

    @Transactional
    public RoleAssignment assign(String roleId, String subjectType, String subjectId) {
        requireManage();
        String tenantId = RequestContextHolder.required().tenantId();
        get(roleId);
        return assignments.save(RoleAssignment.of(tenantId, roleId, subjectType, subjectId));
    }

    @Transactional
    public void unassign(String assignmentId) {
        requireManage();
        String tenantId = RequestContextHolder.required().tenantId();
        assignments.findById(tenantId, assignmentId)
                .orElseThrow(() -> NotFoundException.of("role_assignment", assignmentId));
        assignments.delete(tenantId, assignmentId);
    }

    @Transactional(readOnly = true)
    public List<RoleAssignment> assignmentsOf(String roleId) {
        get(roleId);
        return assignments.findByRole(RequestContextHolder.required().tenantId(), roleId);
    }

    private void requireManage() {
        RequestContext context = RequestContextHolder.required();
        accessControl.requirePermission(context.userId(), context.employeePositionId(),
                PERMISSION_MANAGE_ROLES);
    }
}
