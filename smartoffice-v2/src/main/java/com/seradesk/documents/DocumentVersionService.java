package com.seradesk.documents;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class DocumentVersionService {

    private final Map<String, List<Map<String, Object>>> documentVersions = new ConcurrentHashMap<>();
    private final Map<String, List<Map<String, Object>>> readHistories = new ConcurrentHashMap<>();

    public Map<String, Object> addVersion(String documentId, String objectKey, long fileSize, String createdByUserId, String commitMsg) {
        List<Map<String, Object>> versions = documentVersions.computeIfAbsent(documentId, k -> new ArrayList<>());
        int nextVersionNumber = versions.size() + 1;

        String versionId = "VER-" + UUID.randomUUID().toString().substring(0, 8);
        Map<String, Object> version = Map.of(
                "versionId", versionId,
                "documentId", documentId,
                "versionNumber", nextVersionNumber,
                "objectKey", objectKey,
                "fileSize", fileSize,
                "createdByUserId", createdByUserId,
                "commitMsg", commitMsg != null ? commitMsg : "Uploaded version " + nextVersionNumber,
                "createdAt", Instant.now().toString()
        );

        versions.add(version);
        return version;
    }

    public List<Map<String, Object>> getVersionHistory(String documentId) {
        return documentVersions.getOrDefault(documentId, List.of());
    }

    public void logReadHistory(String documentId, String userId) {
        Map<String, Object> entry = Map.of(
                "documentId", documentId,
                "readByUserId", userId,
                "readAt", Instant.now().toString()
        );
        readHistories.computeIfAbsent(documentId, k -> new ArrayList<>()).add(entry);
    }
}
