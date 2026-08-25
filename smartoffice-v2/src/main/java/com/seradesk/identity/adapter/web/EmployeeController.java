package com.seradesk.identity.adapter.web;

import com.seradesk.identity.application.EmployeeService;
import com.seradesk.identity.domain.Employee;
import com.seradesk.identity.domain.PositionAssignment;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v2/identity/employees")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    public record CreateEmployeeRequest(@NotBlank String displayName, Map<String, Object> attributes) {
    }

    public record AssignPositionRequest(@NotBlank String positionId) {
    }

    public record EmployeeResponse(String id, String displayName, boolean active,
                                   Map<String, Object> attributes) {
        static EmployeeResponse from(Employee employee) {
            return new EmployeeResponse(employee.id(), employee.displayName(), employee.active(),
                    employee.attributes());
        }
    }

    public record AssignmentResponse(String id, String employeeId, String positionId, String departmentId,
                                     String status, String startDate) {
        static AssignmentResponse from(PositionAssignment assignment) {
            return new AssignmentResponse(assignment.id(), assignment.employeeId(), assignment.positionId(),
                    assignment.departmentId(), assignment.status(), assignment.startDate().toString());
        }
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EmployeeResponse create(@Valid @RequestBody CreateEmployeeRequest request) {
        return EmployeeResponse.from(employeeService.create(request.displayName(), request.attributes()));
    }

    @GetMapping
    public List<EmployeeResponse> list() {
        return employeeService.list().stream().map(EmployeeResponse::from).toList();
    }

    @GetMapping("/{id}")
    public EmployeeResponse get(@PathVariable String id) {
        return EmployeeResponse.from(employeeService.get(id));
    }

    @PutMapping("/{id}/attributes")
    public EmployeeResponse updateAttributes(@PathVariable String id,
                                             @RequestBody Map<String, Object> attributes) {
        return EmployeeResponse.from(employeeService.updateAttributes(id, attributes));
    }

    @PatchMapping("/{id}/activate")
    public EmployeeResponse activate(@PathVariable String id) {
        return EmployeeResponse.from(employeeService.activate(id));
    }

    @PatchMapping("/{id}/deactivate")
    public EmployeeResponse deactivate(@PathVariable String id) {
        return EmployeeResponse.from(employeeService.deactivate(id));
    }

    @PostMapping("/{id}/assignments")
    @ResponseStatus(HttpStatus.CREATED)
    public AssignmentResponse assign(@PathVariable String id,
                                     @Valid @RequestBody AssignPositionRequest request) {
        return AssignmentResponse.from(employeeService.assignToPosition(id, request.positionId()));
    }

    @GetMapping("/{id}/assignments")
    public List<AssignmentResponse> assignments(@PathVariable String id) {
        return employeeService.assignments(id).stream().map(AssignmentResponse::from).toList();
    }
}
