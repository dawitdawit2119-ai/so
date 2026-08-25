package com.smartoffice.record;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RecordTeamSubmissionService {

    private final Map<String, Map<String, Object>> teamSubmissions = new ConcurrentHashMap<>();

    public Map<String, Object> initiateTeamSubmission(String title, String leadUserId, List<String> teamMemberUserIds, String tenantId) {
        String teamSubmissionId = "TEAM-SUB-" + UUID.randomUUID().toString().substring(0, 8);
        
        List<Map<String, Object>> memberSignatures = new ArrayList<>();
        for (String memberId : teamMemberUserIds) {
            memberSignatures.add(Map.of("userId", memberId, "signed", false, "signedAt", ""));
        }

        Map<String, Object> submission = Map.of(
                "teamSubmissionId", teamSubmissionId,
                "title", title,
                "leadUserId", leadUserId,
                "tenantId", tenantId,
                "memberSignatures", memberSignatures,
                "status", "PENDING_TEAM_SIGNATURES",
                "createdAt", Instant.now().toString()
        );

        teamSubmissions.put(teamSubmissionId, submission);
        return submission;
    }
}
