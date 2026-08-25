package com.seradesk.identity.application;

import com.seradesk.identity.application.port.EmployeeRepositoryPort;
import com.seradesk.identity.application.port.PositionAssignmentRepositoryPort;
import com.seradesk.identity.application.port.PositionRepositoryPort;
import com.seradesk.identity.domain.Employee;
import com.seradesk.identity.domain.Position;
import com.seradesk.identity.domain.PositionAssignment;
import com.seradesk.identity.domain.event.IdentityEvents;
import com.seradesk.core.context.RequestContextHolder;
import com.seradesk.core.error.ConflictException;
import com.seradesk.core.error.NotFoundException;
import com.seradesk.core.outbox.TransactionalOutboxPublisher;
import com.seradesk.core.schema.SchemaRegistry;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class EmployeeService {

    public static final String SCHEMA_ENTITY = "employee";
    public static final String PERMISSION_MANAGE_EMPLOYEES = "identity.employees.manage";

    private final EmployeeRepositoryPort employees;
    private final PositionRepositoryPort positions;
    private final PositionAssignmentRepositoryPort assignments;
    private final SchemaRegistry schemaRegistry;
    private final com.seradesk.identity.AccessControlApi accessControl;
    private final TransactionalOutboxPublisher outbox;

    public EmployeeService(EmployeeRepositoryPort employees, PositionRepositoryPort positions,
                           PositionAssignmentRepositoryPort assignments, SchemaRegistry schemaRegistry,
                           com.seradesk.identity.AccessControlApi accessControl,
                           TransactionalOutboxPublisher outbox) {
        this.employees = employees;
        this.positions = positions;
        this.assignments = assignments;
        this.schemaRegistry = schemaRegistry;
        this.accessControl = accessControl;
        this.outbox = outbox;
    }

    private void requireManage() {
        var context = RequestContextHolder.required();
        accessControl.requirePermission(context.userId(), context.employeePositionId(),
                PERMISSION_MANAGE_EMPLOYEES);
    }

    @Transactional
    public Employee create(String displayName, Map<String, Object> attributes) {
        requireManage();
        String tenantId = RequestContextHolder.required().tenantId();
        Map<String, Object> validated = schemaRegistry.validated(tenantId, SCHEMA_ENTITY, attributes);
        Object email = validated.get(Employee.ATTR_EMAIL);
        if (email != null && employees.existsByAttribute(tenantId, Employee.ATTR_EMAIL, String.valueOf(email))) {
            throw new ConflictException("employee_email_already_exists",
                    "An employee with email '" + email + "' already exists");
        }
        return employees.save(Employee.create(tenantId, displayName, validated));
    }

    @Transactional(readOnly = true)
    public Employee get(String id) {
        String tenantId = RequestContextHolder.required().tenantId();
        return employees.findById(tenantId, id).orElseThrow(() -> NotFoundException.of("employee", id));
    }

    @Transactional(readOnly = true)
    public List<Employee> list() {
        return employees.findAll(RequestContextHolder.required().tenantId());
    }

    @Transactional
    public Employee updateAttributes(String id, Map<String, Object> attributes) {
        requireManage();
        String tenantId = RequestContextHolder.required().tenantId();
        Employee employee = get(id);
        employee.updateAttributes(schemaRegistry.validated(tenantId, SCHEMA_ENTITY, attributes));
        return employees.save(employee);
    }

    @Transactional
    public Employee activate(String id) {
        requireManage();
        Employee employee = get(id);
        employee.activate();
        return employees.save(employee);
    }

    @Transactional
    public Employee deactivate(String id) {
        requireManage();
        Employee employee = get(id);
        employee.deactivate();
        return employees.save(employee);
    }

    /** Assign an employee to a position; the resulting assignment is the platform's actor identity. */
    @Transactional
    public PositionAssignment assignToPosition(String employeeId, String positionId) {
        requireManage();
        String tenantId = RequestContextHolder.required().tenantId();
        Employee employee = get(employeeId);
        Position position = positions.findById(tenantId, positionId)
                .orElseThrow(() -> NotFoundException.of("position", positionId));

        boolean alreadyAssigned = assignments.findActiveByEmployee(tenantId, employeeId).stream()
                .anyMatch(a -> a.positionId().equals(positionId));
        if (alreadyAssigned) {
            throw new ConflictException("employee_already_assigned_to_position",
                    "Employee already holds this position");
        }

        PositionAssignment assignment = assignments.save(
                PositionAssignment.create(tenantId, employee.id(), position.id(), position.departmentId()));
        outbox.stage(IdentityEvents.EmployeeAssigned.NAME, "PositionAssignment", assignment.id(),
                new IdentityEvents.EmployeeAssigned(assignment.id(), employeeId, positionId, position.departmentId()));
        return assignment;
    }

    @Transactional(readOnly = true)
    public List<PositionAssignment> assignments(String employeeId) {
        return assignments.findActiveByEmployee(RequestContextHolder.required().tenantId(), employeeId);
    }
}
