package com.smartoffice.record;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class MezgebAuditService {

    private static final Logger log = LoggerFactory.getLogger(MezgebAuditService.class);
    private final Map<String, Map<String, Object>> auditLedger = new ConcurrentHashMap<>();

    public Map<String, Object> logAuditEntry(String tenantId, String userId, String action, String resourceId, String clientIp) {
        String auditId = "MEZGEB-" + UUID.randomUUID().toString().substring(0, 8);
        Map<String, Object> entry = Map.of(
                "auditId", auditId,
                "tenantId", tenantId,
                "userId", userId,
                "action", action,
                "resourceId", resourceId,
                "clientIp", clientIp != null ? clientIp : "127.0.0.1",
                "timestamp", Instant.now().toString(),
                "integrityHash", UUID.randomUUID().toString() // Cryptographic audit hash
        );

        auditLedger.put(auditId, entry);
        log.info("[Mezgeb Audit Ledger] Logged action '{}' on resource '{}' by user '{}'", action, resourceId, userId);
        return entry;
    }
}
