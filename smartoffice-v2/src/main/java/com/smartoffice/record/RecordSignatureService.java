package com.smartoffice.record;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RecordSignatureService {

    private final Map<String, Map<String, Object>> signatures = new ConcurrentHashMap<>();
    private final Map<String, Map<String, Object>> stamps = new ConcurrentHashMap<>();

    public Map<String, Object> signRecord(String recordId, String signerUserId, String signatureHash) {
        String signatureId = "SIG-" + UUID.randomUUID().toString().substring(0, 8);
        Map<String, Object> sig = Map.of(
                "signatureId", signatureId,
                "recordId", recordId,
                "signerUserId", signerUserId,
                "signatureHash", signatureHash,
                "signedAt", Instant.now().toString(),
                "verified", true
        );
        signatures.put(recordId, sig);
        return sig;
    }

    public Map<String, Object> applyStamp(String recordId, String stampType, String officialUnitId) {
        String stampId = "STAMP-" + UUID.randomUUID().toString().substring(0, 8);
        Map<String, Object> stamp = Map.of(
                "stampId", stampId,
                "recordId", recordId,
                "stampType", stampType != null ? stampType : "OFFICIAL_SEAL",
                "officialUnitId", officialUnitId,
                "appliedAt", Instant.now().toString()
        );
        stamps.put(recordId, stamp);
        return stamp;
    }
}
