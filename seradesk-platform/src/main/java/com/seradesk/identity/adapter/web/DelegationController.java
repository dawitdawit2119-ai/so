package com.seradesk.identity.adapter.web;

import com.seradesk.identity.application.DelegationService;
import com.seradesk.identity.domain.PositionDelegation;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v2/identity/delegations")
public class DelegationController {

    private final DelegationService delegationService;

    public DelegationController(DelegationService delegationService) {
        this.delegationService = delegationService;
    }

    public record CreateDelegationRequest(@NotBlank String delegatorAssignmentId,
                                          @NotBlank String delegateEmployeeId,
                                          String delegationLetterRecordId,
                                          @NotNull Instant startDate,
                                          @NotNull Instant endDate) {
    }

    public record ExtendDelegationRequest(@NotNull Instant endDate) {
    }

    public record DelegationResponse(String id, String delegatorAssignmentId, String delegateEmployeeId,
                                     String positionId, String departmentId, String status,
                                     String startDate, String endDate, String delegationLetterRecordId) {
        static DelegationResponse from(PositionDelegation delegation) {
            return new DelegationResponse(delegation.id(), delegation.delegatorAssignmentId(),
                    delegation.delegateEmployeeId(), delegation.positionId(), delegation.departmentId(),
                    delegation.status(), String.valueOf(delegation.startDate()),
                    String.valueOf(delegation.endDate()), delegation.delegationLetterRecordId());
        }
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DelegationResponse delegate(@Valid @RequestBody CreateDelegationRequest request) {
        return DelegationResponse.from(delegationService.delegate(request.delegatorAssignmentId(),
                request.delegateEmployeeId(), request.delegationLetterRecordId(),
                request.startDate(), request.endDate()));
    }

    @GetMapping("/can-delegate")
    public Map<String, Object> canDelegate(@RequestParam String assignmentId) {
        return delegationService.canDelegate(assignmentId);
    }

    @PatchMapping("/{id}/accept")
    public DelegationResponse accept(@PathVariable String id) {
        return DelegationResponse.from(delegationService.accept(id));
    }

    @PatchMapping("/{id}/reject")
    public DelegationResponse reject(@PathVariable String id) {
        return DelegationResponse.from(delegationService.reject(id));
    }

    @PatchMapping("/{id}/end")
    public DelegationResponse end(@PathVariable String id) {
        return DelegationResponse.from(delegationService.end(id));
    }

    @PatchMapping("/{id}/extend")
    public DelegationResponse extend(@PathVariable String id,
                                     @Valid @RequestBody ExtendDelegationRequest request) {
        return DelegationResponse.from(delegationService.extend(id, request.endDate()));
    }

    @GetMapping("/delegated-to-me")
    public List<DelegationResponse> delegatedToMe(@RequestParam String employeeId) {
        return delegationService.myDelegatedPositions(employeeId).stream()
                .map(DelegationResponse::from).toList();
    }

    @GetMapping("/my-delegates")
    public List<DelegationResponse> myDelegates(@RequestParam String assignmentId) {
        return delegationService.myDelegates(assignmentId).stream()
                .map(DelegationResponse::from).toList();
    }
}
