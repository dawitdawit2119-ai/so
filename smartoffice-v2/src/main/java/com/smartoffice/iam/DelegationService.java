package com.smartoffice.iam;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class DelegationService {

    private final Map<String, Map<String, Object>> activeDelegations = new ConcurrentHashMap<>();

    public Map<String, Object> delegatePosition(String delegatorPositionId, String delegateeUserId, String startDate, String endDate, String reason) {
        String delegationId = "DEL-" + UUID.randomUUID().toString().substring(0, 8);
        Map<String, Object> delegation = Map.of(
                "delegationId", delegationId,
                "delegatorPositionId", delegatorPositionId,
                "delegateeUserId", delegateeUserId,
                "startDate", startDate,
                "endDate", endDate,
                "reason", reason != null ? reason : "ANNUAL_LEAVE",
                "status", "ACTIVE",
                "createdAt", Instant.now().toString()
        );
        activeDelegations.put(delegatorPositionId, delegation);
        return delegation;
    }

    public boolean hasActiveDelegation(String delegatorPositionId) {
        Map<String, Object> del = activeDelegations.get(delegatorPositionId);
        return del != null && "ACTIVE".equals(del.get("status"));
    }
}
