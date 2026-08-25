package com.smartoffice.performance;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OkrService {

    private final Map<String, Map<String, Object>> goals = new ConcurrentHashMap<>();
    private final Map<String, List<Map<String, Object>>> majorTasks = new ConcurrentHashMap<>();

    public Map<String, Object> createGoal(String title, String tenantId, String ownerUserId, String planYear) {
        String goalId = "GOAL-" + UUID.randomUUID().toString().substring(0, 8);
        Map<String, Object> goal = Map.of(
                "goalId", goalId,
                "title", title,
                "tenantId", tenantId,
                "ownerUserId", ownerUserId,
                "planYear", planYear != null ? planYear : "2026",
                "progressPercent", 0.0,
                "status", "ACTIVE",
                "createdAt", Instant.now().toString()
        );
        goals.put(goalId, goal);
        return goal;
    }

    public Map<String, Object> addMajorTask(String goalId, String taskTitle, double weightPercent) {
        String taskId = "TASK-" + UUID.randomUUID().toString().substring(0, 8);
        Map<String, Object> task = Map.of(
                "taskId", taskId,
                "goalId", goalId,
                "taskTitle", taskTitle,
                "weightPercent", weightPercent,
                "status", "IN_PROGRESS",
                "progressPercent", 0.0
        );

        majorTasks.computeIfAbsent(goalId, k -> new ArrayList<>()).add(task);
        return task;
    }
}
