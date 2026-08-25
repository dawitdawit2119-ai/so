package com.seradesk.identity.application;

import com.seradesk.identity.application.port.DepartmentHierarchyPort;
import com.seradesk.identity.application.port.DepartmentRepositoryPort;
import com.seradesk.identity.application.port.OrganizationRepositoryPort;
import com.seradesk.identity.domain.Department;
import com.seradesk.core.context.RequestContextHolder;
import com.seradesk.core.error.NotFoundException;
import com.seradesk.core.schema.SchemaRegistry;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class DepartmentService {

    public static final String SCHEMA_ENTITY = "department";

    private final DepartmentRepositoryPort departments;
    private final OrganizationRepositoryPort organizations;
    private final DepartmentHierarchyPort hierarchy;
    private final SchemaRegistry schemaRegistry;
    private final com.seradesk.identity.AccessControlApi accessControl;

    public DepartmentService(DepartmentRepositoryPort departments, OrganizationRepositoryPort organizations,
                             DepartmentHierarchyPort hierarchy, SchemaRegistry schemaRegistry,
                             com.seradesk.identity.AccessControlApi accessControl) {
        this.departments = departments;
        this.organizations = organizations;
        this.hierarchy = hierarchy;
        this.schemaRegistry = schemaRegistry;
        this.accessControl = accessControl;
    }

    private void requireManage() {
        var context = RequestContextHolder.required();
        accessControl.requirePermission(context.userId(), context.employeePositionId(),
                OrganizationService.PERMISSION_MANAGE_STRUCTURE);
    }

    @Transactional
    public Department create(String organizationId, String parentDepartmentId, String name,
                             Map<String, Object> attributes) {
        requireManage();
        String tenantId = RequestContextHolder.required().tenantId();
        organizations.findById(tenantId, organizationId)
                .orElseThrow(() -> NotFoundException.of("organization", organizationId));
        if (parentDepartmentId != null) {
            departments.findById(tenantId, parentDepartmentId)
                    .orElseThrow(() -> NotFoundException.of("department", parentDepartmentId));
        }
        Map<String, Object> validated = schemaRegistry.validated(tenantId, SCHEMA_ENTITY, attributes);
        Department department = departments.save(
                Department.create(tenantId, organizationId, parentDepartmentId, name, validated));
        hierarchy.indexDepartment(department.id(), parentDepartmentId);
        return department;
    }

    @Transactional(readOnly = true)
    public Department get(String id) {
        String tenantId = RequestContextHolder.required().tenantId();
        return departments.findById(tenantId, id).orElseThrow(() -> NotFoundException.of("department", id));
    }

    @Transactional(readOnly = true)
    public List<Department> listByOrganization(String organizationId) {
        return departments.findByOrganization(RequestContextHolder.required().tenantId(), organizationId);
    }

    /** The department and every descendant, answered by the closure table in one query. */
    @Transactional(readOnly = true)
    public List<Department> subtree(String departmentId) {
        get(departmentId);
        List<String> ids = hierarchy.subtreeIds(departmentId);
        return departments.findByIds(RequestContextHolder.required().tenantId(), ids);
    }

    @Transactional
    public Department updateAttributes(String id, Map<String, Object> attributes) {
        requireManage();
        String tenantId = RequestContextHolder.required().tenantId();
        Department department = get(id);
        department.updateAttributes(schemaRegistry.validated(tenantId, SCHEMA_ENTITY, attributes));
        return departments.save(department);
    }
}
