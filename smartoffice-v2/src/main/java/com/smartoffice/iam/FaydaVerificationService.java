package com.smartoffice.iam;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class FaydaVerificationService {

    private final Map<String, Map<String, Object>> faydaTransactions = new ConcurrentHashMap<>();

    public Map<String, Object> verifyNationalId(String finNumber, String userId, String tenantId) {
        String transactionId = "FAYDA-TX-" + UUID.randomUUID().toString().substring(0, 8);
        Map<String, Object> transaction = Map.of(
                "transactionId", transactionId,
                "finNumber", finNumber,
                "userId", userId,
                "tenantId", tenantId,
                "verificationStatus", "VERIFIED",
                "identityMatchScore", 99.8,
                "verifiedAt", Instant.now().toString()
        );
        faydaTransactions.put(userId, transaction);
        return transaction;
    }
}
