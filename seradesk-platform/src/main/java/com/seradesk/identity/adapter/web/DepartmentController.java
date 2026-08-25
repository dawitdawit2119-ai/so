package com.seradesk.identity.adapter.web;

import com.seradesk.identity.application.DepartmentService;
import com.seradesk.identity.domain.Department;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v2/identity/departments")
public class DepartmentController {

    private final DepartmentService departmentService;

    public DepartmentController(DepartmentService departmentService) {
        this.departmentService = departmentService;
    }

    public record CreateDepartmentRequest(@NotBlank String organizationId, String parentDepartmentId,
                                          @NotBlank String name, Map<String, Object> attributes) {
    }

    public record DepartmentResponse(String id, String organizationId, String parentDepartmentId,
                                     String name, Map<String, Object> attributes) {
        static DepartmentResponse from(Department department) {
            return new DepartmentResponse(department.id(), department.organizationId(),
                    department.parentDepartmentId(), department.name(), department.attributes());
        }
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DepartmentResponse create(@Valid @RequestBody CreateDepartmentRequest request) {
        return DepartmentResponse.from(departmentService.create(request.organizationId(),
                request.parentDepartmentId(), request.name(), request.attributes()));
    }

    @GetMapping
    public List<DepartmentResponse> listByOrganization(@RequestParam String organizationId) {
        return departmentService.listByOrganization(organizationId).stream()
                .map(DepartmentResponse::from).toList();
    }

    @GetMapping("/{id}")
    public DepartmentResponse get(@PathVariable String id) {
        return DepartmentResponse.from(departmentService.get(id));
    }

    @GetMapping("/{id}/subtree")
    public List<DepartmentResponse> subtree(@PathVariable String id) {
        return departmentService.subtree(id).stream().map(DepartmentResponse::from).toList();
    }

    @PutMapping("/{id}/attributes")
    public DepartmentResponse updateAttributes(@PathVariable String id,
                                               @RequestBody Map<String, Object> attributes) {
        return DepartmentResponse.from(departmentService.updateAttributes(id, attributes));
    }
}
