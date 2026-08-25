package com.smartoffice.performance;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class StrategicPlanService {

    private final Map<String, Map<String, Object>> annualPlans = new ConcurrentHashMap<>();

    public Map<String, Object> createAnnualPlan(String planYear, String title, String tenantId) {
        String planId = "PLAN-" + UUID.randomUUID().toString().substring(0, 8);
        Map<String, Object> plan = Map.of(
                "planId", planId,
                "planYear", planYear,
                "title", title,
                "tenantId", tenantId,
                "status", "APPROVED",
                "createdAt", Instant.now().toString()
        );
        annualPlans.put(planId, plan);
        return plan;
    }
}
