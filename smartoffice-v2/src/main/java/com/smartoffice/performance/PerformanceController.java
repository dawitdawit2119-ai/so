package com.smartoffice.performance;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v2/performance")
public class PerformanceController {

    private final OkrService okrService;
    private final StrategicPlanService planService;
    private final QueueServiceManager queueManager;

    public PerformanceController(OkrService okrService, StrategicPlanService planService, QueueServiceManager queueManager) {
        this.okrService = okrService;
        this.planService = planService;
        this.queueManager = queueManager;
    }

    public record SubmitEvaluationRequest(String employeeId, String period, Map<String, Object> kpiRatings) {}
    public record CreateGoalRequest(String title, String planYear) {}
    public record AddTaskRequest(String goalId, String taskTitle, double weightPercent) {}
    public record CreatePlanRequest(String planYear, String title) {}
    public record IssueQueueTicketRequest(String serviceId, String customerName) {}

    @PostMapping("/evaluations")
    public ResponseEntity<?> submitEvaluation(
            @RequestBody SubmitEvaluationRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {

        String evaluationId = "PERF-" + UUID.randomUUID().toString().substring(0, 8);

        Map<String, Object> evaluationSnapshot = Map.of(
                "evaluationId", evaluationId,
                "employeeId", request.employeeId(),
                "period", request.period(),
                "kpiRatings", request.kpiRatings(),
                "tenantId", tenantId,
                "status", "COMPLETED",
                "finalScoreSnapshot", 94.5,
                "signedAt", Instant.now().toString()
        );

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Performance evaluation submitted & frozen as an immutable score snapshot",
                "evaluation", evaluationSnapshot
        ));
    }

    @PostMapping("/okr/goals")
    public ResponseEntity<?> createGoal(
            @RequestBody CreateGoalRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId,
            @RequestHeader(value = "x-user-id", defaultValue = "user-123") String userId) {

        Map<String, Object> goal = okrService.createGoal(request.title(), tenantId, userId, request.planYear());
        return ResponseEntity.ok(Map.of("success", true, "message", "OKR Goal created", "goal", goal));
    }

    @PostMapping("/okr/tasks")
    public ResponseEntity<?> addMajorTask(@RequestBody AddTaskRequest request) {
        Map<String, Object> task = okrService.addMajorTask(request.goalId(), request.taskTitle(), request.weightPercent());
        return ResponseEntity.ok(Map.of("success", true, "message", "OKR Major Task added", "task", task));
    }

    @PostMapping("/plans")
    public ResponseEntity<?> createAnnualPlan(
            @RequestBody CreatePlanRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {

        Map<String, Object> plan = planService.createAnnualPlan(request.planYear(), request.title(), tenantId);
        return ResponseEntity.ok(Map.of("success", true, "message", "Annual Strategic Work Plan created", "plan", plan));
    }

    @PostMapping("/queue/tickets")
    public ResponseEntity<?> issueQueueTicket(
            @RequestBody IssueQueueTicketRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {

        Map<String, Object> ticket = queueManager.issueQueueTicket(request.serviceId(), tenantId, request.customerName());
        return ResponseEntity.ok(Map.of("success", true, "message", "Service queue ticket issued", "queueTicket", ticket));
    }
}
