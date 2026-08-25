package com.smartoffice.record.adapter.web;

import com.smartoffice.record.application.ApprovalWorkflowService;
import com.smartoffice.record.domain.ApprovalFlow;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v2/approvals")
public class ApprovalController {

    private final ApprovalWorkflowService workflowService;

    public ApprovalController(ApprovalWorkflowService workflowService) {
        this.workflowService = workflowService;
    }

    public record SubmitRequest(@NotBlank String letterId) {
    }

    public record DecisionRequest(@NotBlank String action, String remark) {
    }

    public record FlowResponse(String id, String letterId, String currentApproverPositionId,
                               boolean active, boolean onReview, String createdAt, String completedAt) {
        static FlowResponse from(ApprovalFlow flow) {
            return new FlowResponse(flow.id(), flow.letterId(), flow.currentApproverPositionId(),
                    flow.active(), flow.onReview(), flow.createdAt().toString(),
                    flow.completedAt() == null ? null : flow.completedAt().toString());
        }
    }

    @PostMapping("/submit")
    @ResponseStatus(HttpStatus.CREATED)
    public FlowResponse submit(@Valid @RequestBody SubmitRequest request) {
        return FlowResponse.from(workflowService.submit(request.letterId()));
    }

    @GetMapping("/my-queue")
    public List<FlowResponse> myQueue() {
        return workflowService.myQueue().stream().map(FlowResponse::from).toList();
    }

    @PatchMapping("/{flowId}/start-review")
    public FlowResponse startReview(@PathVariable String flowId) {
        return FlowResponse.from(workflowService.startReview(flowId));
    }

    @PostMapping("/{flowId}/decision")
    public FlowResponse decide(@PathVariable String flowId, @Valid @RequestBody DecisionRequest request) {
        return FlowResponse.from(workflowService.decide(flowId, request.action(), request.remark()));
    }
}
