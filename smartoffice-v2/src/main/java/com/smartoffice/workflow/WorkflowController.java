package com.smartoffice.workflow;

import org.flowable.engine.runtime.ProcessInstance;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v2/workflows")
public class WorkflowController {

    private final WorkflowService workflowService;

    public WorkflowController(WorkflowService workflowService) {
        this.workflowService = workflowService;
    }

    public record StartWorkflowRequest(String documentId) {}
    public record CompleteTaskRequest(String taskId, boolean approved) {}

    @PostMapping("/start")
    public ResponseEntity<?> startProcess(
            @RequestBody StartWorkflowRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId,
            @RequestHeader(value = "x-user-id", defaultValue = "user-123") String userId) {

        ProcessInstance process = workflowService.startDocumentApproval(request.documentId(), tenantId, userId);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Dynamic BPMN 2.0 process instance started",
                "processInstanceId", process.getId(),
                "businessKey", process.getBusinessKey()
        ));
    }

    @GetMapping("/tasks")
    public ResponseEntity<?> getPendingTasks(@RequestParam(defaultValue = "MANAGERS") String group) {
        return ResponseEntity.ok(workflowService.getPendingTasks(group));
    }

    @PostMapping("/complete")
    public ResponseEntity<?> completeTask(@RequestBody CompleteTaskRequest request) {
        workflowService.completeTask(request.taskId(), request.approved());
        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Workflow task completed: Approved = " + request.approved()
        ));
    }
}
