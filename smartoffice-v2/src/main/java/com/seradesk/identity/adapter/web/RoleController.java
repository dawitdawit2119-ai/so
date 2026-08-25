package com.seradesk.identity.adapter.web;

import com.seradesk.identity.application.RoleService;
import com.seradesk.identity.domain.Role;
import com.seradesk.identity.domain.RoleAssignment;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/v2/identity/roles")
public class RoleController {

    private final RoleService roleService;

    public RoleController(RoleService roleService) {
        this.roleService = roleService;
    }

    public record CreateRoleRequest(@NotBlank String name, Set<String> permissions) {
    }

    public record PermissionRequest(@NotBlank String permission) {
    }

    public record AssignRequest(@NotBlank String subjectType, @NotBlank String subjectId) {
    }

    public record RoleResponse(String id, String name, Set<String> permissions) {
        static RoleResponse from(Role role) {
            return new RoleResponse(role.id(), role.name(), role.permissions());
        }
    }

    public record AssignmentResponse(String id, String roleId, String subjectType, String subjectId) {
        static AssignmentResponse from(RoleAssignment assignment) {
            return new AssignmentResponse(assignment.id(), assignment.roleId(),
                    assignment.subjectType(), assignment.subjectId());
        }
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RoleResponse create(@Valid @RequestBody CreateRoleRequest request) {
        return RoleResponse.from(roleService.create(request.name(), request.permissions()));
    }

    @GetMapping
    public List<RoleResponse> list() {
        return roleService.list().stream().map(RoleResponse::from).toList();
    }

    @GetMapping("/{id}")
    public RoleResponse get(@PathVariable String id) {
        return RoleResponse.from(roleService.get(id));
    }

    @PostMapping("/{id}/permissions")
    public RoleResponse grant(@PathVariable String id, @Valid @RequestBody PermissionRequest request) {
        return RoleResponse.from(roleService.grantPermission(id, request.permission()));
    }

    @DeleteMapping("/{id}/permissions")
    public RoleResponse revoke(@PathVariable String id, @Valid @RequestBody PermissionRequest request) {
        return RoleResponse.from(roleService.revokePermission(id, request.permission()));
    }

    @PostMapping("/{id}/assignments")
    @ResponseStatus(HttpStatus.CREATED)
    public AssignmentResponse assign(@PathVariable String id, @Valid @RequestBody AssignRequest request) {
        return AssignmentResponse.from(
                roleService.assign(id, request.subjectType(), request.subjectId()));
    }

    @GetMapping("/{id}/assignments")
    public List<AssignmentResponse> assignments(@PathVariable String id) {
        return roleService.assignmentsOf(id).stream().map(AssignmentResponse::from).toList();
    }

    @DeleteMapping("/assignments/{assignmentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unassign(@PathVariable String assignmentId) {
        roleService.unassign(assignmentId);
    }
}
