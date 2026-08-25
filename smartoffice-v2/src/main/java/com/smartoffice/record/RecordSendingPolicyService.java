package com.smartoffice.record;

import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RecordSendingPolicyService {

    private final Map<String, Set<String>> allowedReceivingUnits = new ConcurrentHashMap<>();

    public void allowSendingRoute(String tenantId, String senderUnitId, String allowedReceiverUnitId) {
        allowedReceivingUnits.computeIfAbsent(tenantId + ":" + senderUnitId, k -> ConcurrentHashMap.newKeySet())
                .add(allowedReceiverUnitId);
    }

    public boolean isSendingAllowed(String tenantId, String senderUnitId, String receiverUnitId) {
        Set<String> allowed = allowedReceivingUnits.get(tenantId + ":" + senderUnitId);
        if (allowed == null || allowed.isEmpty()) {
            // Default: Allow intra-tenant sending if no restrictive policy rules defined
            return true;
        }
        return allowed.contains(receiverUnitId);
    }
}
