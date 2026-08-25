package com.smartoffice.iam.application;

import com.smartoffice.iam.application.port.DepartmentRepositoryPort;
import com.smartoffice.iam.application.port.PositionRepositoryPort;
import com.smartoffice.iam.domain.Position;
import com.smartoffice.kernel.context.RequestContextHolder;
import com.smartoffice.kernel.error.NotFoundException;
import com.smartoffice.kernel.schema.SchemaRegistry;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class PositionService {

    public static final String SCHEMA_ENTITY = "position";

    private final PositionRepositoryPort positions;
    private final DepartmentRepositoryPort departments;
    private final SchemaRegistry schemaRegistry;
    private final com.smartoffice.iam.AccessControlApi accessControl;

    public PositionService(PositionRepositoryPort positions, DepartmentRepositoryPort departments,
                           SchemaRegistry schemaRegistry,
                           com.smartoffice.iam.AccessControlApi accessControl) {
        this.positions = positions;
        this.departments = departments;
        this.schemaRegistry = schemaRegistry;
        this.accessControl = accessControl;
    }

    private void requireManage() {
        var context = RequestContextHolder.required();
        accessControl.requirePermission(context.userId(), context.employeePositionId(),
                OrganizationService.PERMISSION_MANAGE_STRUCTURE);
    }

    @Transactional
    public Position create(String departmentId, String reportsToPositionId, String title,
                           Map<String, Object> attributes) {
        requireManage();
        String tenantId = RequestContextHolder.required().tenantId();
        departments.findById(tenantId, departmentId)
                .orElseThrow(() -> NotFoundException.of("department", departmentId));
        if (reportsToPositionId != null) {
            positions.findById(tenantId, reportsToPositionId)
                    .orElseThrow(() -> NotFoundException.of("position", reportsToPositionId));
        }
        Map<String, Object> validated = schemaRegistry.validated(tenantId, SCHEMA_ENTITY, attributes);
        return positions.save(Position.create(tenantId, departmentId, reportsToPositionId, title, validated));
    }

    @Transactional(readOnly = true)
    public Position get(String id) {
        String tenantId = RequestContextHolder.required().tenantId();
        return positions.findById(tenantId, id).orElseThrow(() -> NotFoundException.of("position", id));
    }

    @Transactional(readOnly = true)
    public List<Position> listByDepartment(String departmentId) {
        return positions.findByDepartment(RequestContextHolder.required().tenantId(), departmentId);
    }

    @Transactional(readOnly = true)
    public List<Position> directReports(String positionId) {
        return positions.findDirectReports(RequestContextHolder.required().tenantId(), positionId);
    }

    @Transactional
    public Position changeReportsTo(String positionId, String newReportsToPositionId) {
        requireManage();
        String tenantId = RequestContextHolder.required().tenantId();
        Position position = get(positionId);
        if (newReportsToPositionId != null) {
            positions.findById(tenantId, newReportsToPositionId)
                    .orElseThrow(() -> NotFoundException.of("position", newReportsToPositionId));
        }
        position.changeReportsTo(newReportsToPositionId);
        return positions.save(position);
    }

    @Transactional
    public Position updateAttributes(String id, Map<String, Object> attributes) {
        requireManage();
        String tenantId = RequestContextHolder.required().tenantId();
        Position position = get(id);
        position.updateAttributes(schemaRegistry.validated(tenantId, SCHEMA_ENTITY, attributes));
        return positions.save(position);
    }
}
