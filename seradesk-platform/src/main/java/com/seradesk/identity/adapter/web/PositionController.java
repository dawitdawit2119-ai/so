package com.seradesk.identity.adapter.web;

import com.seradesk.identity.application.PositionService;
import com.seradesk.identity.domain.Position;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v2/identity/positions")
public class PositionController {

    private final PositionService positionService;

    public PositionController(PositionService positionService) {
        this.positionService = positionService;
    }

    public record CreatePositionRequest(@NotBlank String departmentId, String reportsToPositionId,
                                        @NotBlank String title, Map<String, Object> attributes) {
    }

    public record ChangeReportsToRequest(String reportsToPositionId) {
    }

    public record PositionResponse(String id, String departmentId, String reportsToPositionId,
                                   String title, boolean active, Map<String, Object> attributes) {
        static PositionResponse from(Position position) {
            return new PositionResponse(position.id(), position.departmentId(),
                    position.reportsToPositionId(), position.title(), position.active(),
                    position.attributes());
        }
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PositionResponse create(@Valid @RequestBody CreatePositionRequest request) {
        return PositionResponse.from(positionService.create(request.departmentId(),
                request.reportsToPositionId(), request.title(), request.attributes()));
    }

    @GetMapping
    public List<PositionResponse> listByDepartment(@RequestParam String departmentId) {
        return positionService.listByDepartment(departmentId).stream().map(PositionResponse::from).toList();
    }

    @GetMapping("/{id}")
    public PositionResponse get(@PathVariable String id) {
        return PositionResponse.from(positionService.get(id));
    }

    @GetMapping("/{id}/direct-reports")
    public List<PositionResponse> directReports(@PathVariable String id) {
        return positionService.directReports(id).stream().map(PositionResponse::from).toList();
    }

    @PatchMapping("/{id}/reports-to")
    public PositionResponse changeReportsTo(@PathVariable String id,
                                            @RequestBody ChangeReportsToRequest request) {
        return PositionResponse.from(positionService.changeReportsTo(id, request.reportsToPositionId()));
    }

    @PutMapping("/{id}/attributes")
    public PositionResponse updateAttributes(@PathVariable String id,
                                             @RequestBody Map<String, Object> attributes) {
        return PositionResponse.from(positionService.updateAttributes(id, attributes));
    }
}
