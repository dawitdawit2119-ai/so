package com.smartoffice.record;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RecordWorkflowService {

    private final Map<String, Map<String, Object>> incomingInstances = new ConcurrentHashMap<>();
    private final Map<String, Map<String, Object>> outgoingInstances = new ConcurrentHashMap<>();
    private final Map<String, List<Map<String, Object>>> recordBoxes = new ConcurrentHashMap<>();

    public Map<String, Object> createIncomingInstance(String recordId, String tenantId, String receivingUnitId, String senderInfo) {
        String instanceId = "INC-" + System.currentTimeMillis();
        Map<String, Object> instance = Map.of(
                "instanceId", instanceId,
                "recordId", recordId,
                "tenantId", tenantId,
                "receivingUnitId", receivingUnitId,
                "senderInfo", senderInfo != null ? senderInfo : "External Sender",
                "status", "REGISTERED",
                "registeredAt", Instant.now().toString()
        );
        incomingInstances.put(instanceId, instance);
        return instance;
    }

    public Map<String, Object> createOutgoingInstance(String recordId, String tenantId, String sendingUnitId, List<String> receivers) {
        String instanceId = "OUT-" + System.currentTimeMillis();
        Map<String, Object> instance = Map.of(
                "instanceId", instanceId,
                "recordId", recordId,
                "tenantId", tenantId,
                "sendingUnitId", sendingUnitId,
                "receivers", receivers != null ? receivers : List.of(),
                "status", "DISPATCHED",
                "dispatchedAt", Instant.now().toString()
        );
        outgoingInstances.put(instanceId, instance);
        return instance;
    }

    public void archiveToRecordBox(String tenantId, String boxId, String recordId) {
        Map<String, Object> archiveEntry = Map.of(
                "boxId", boxId,
                "recordId", recordId,
                "archivedAt", Instant.now().toString()
        );
        recordBoxes.computeIfAbsent(tenantId + ":" + boxId, k -> new ArrayList<>()).add(archiveEntry);
    }
}
