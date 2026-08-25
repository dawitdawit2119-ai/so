package com.smartoffice.iam;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class PositionTransferService {

    private final Map<String, Map<String, Object>> positionChangeRequests = new ConcurrentHashMap<>();

    public Map<String, Object> requestPositionChange(String employeeId, String currentPositionId, String targetPositionId, String reason) {
        String requestId = "PCR-" + UUID.randomUUID().toString().substring(0, 8);
        Map<String, Object> request = Map.of(
                "requestId", requestId,
                "employeeId", employeeId,
                "currentPositionId", currentPositionId,
                "targetPositionId", targetPositionId,
                "reason", reason != null ? reason : "PROMOTION",
                "status", "PENDING_APPROVAL",
                "requestedAt", Instant.now().toString()
        );
        positionChangeRequests.put(requestId, request);
        return request;
    }
}
