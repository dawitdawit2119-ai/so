package com.smartoffice.record;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RecordRoutingService {

    private final Map<String, List<Map<String, Object>>> recordRoutes = new ConcurrentHashMap<>();
    private final Map<String, List<Map<String, Object>>> collaboratorComments = new ConcurrentHashMap<>();

    public void forwardRecord(String recordId, String senderId, String targetUnitId, String targetPositionId, String remark) {
        Map<String, Object> route = Map.of(
                "recordId", recordId,
                "senderId", senderId,
                "targetUnitId", targetUnitId,
                "targetPositionId", targetPositionId != null ? targetPositionId : "DEFAULT_POS",
                "remark", remark != null ? remark : "",
                "forwardedAt", Instant.now().toString()
        );

        recordRoutes.computeIfAbsent(recordId, k -> new ArrayList<>()).add(route);
    }

    public void addCollaboratorComment(String recordId, String userId, String comment) {
        Map<String, Object> entry = Map.of(
                "recordId", recordId,
                "userId", userId,
                "comment", comment,
                "timestamp", Instant.now().toString()
        );

        collaboratorComments.computeIfAbsent(recordId, k -> new ArrayList<>()).add(entry);
    }

    public List<Map<String, Object>> getForwardHistory(String recordId) {
        return recordRoutes.getOrDefault(recordId, List.of());
    }

    public List<Map<String, Object>> getComments(String recordId) {
        return collaboratorComments.getOrDefault(recordId, List.of());
    }
}
