package com.smartoffice.record;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;

@Service
public class RecordEscalationService {

    private static final Logger log = LoggerFactory.getLogger(RecordEscalationService.class);

    public Map<String, Object> escalateRecord(String recordId, String currentPositionId, String supervisorPositionId, String reason) {
        log.warn("[Record Escalation] Record '{}' escalated from position '{}' to supervisor '{}' due to: {}",
                recordId, currentPositionId, supervisorPositionId, reason);

        return Map.of(
                "recordId", recordId,
                "previousPositionId", currentPositionId,
                "escalatedToPositionId", supervisorPositionId,
                "reason", reason != null ? reason : "REVIEW_TIMEOUT_EXCEEDED",
                "escalatedAt", Instant.now().toString(),
                "status", "ESCALATED"
        );
    }
}
