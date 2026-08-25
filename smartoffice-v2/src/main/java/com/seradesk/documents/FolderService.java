package com.seradesk.documents;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class FolderService {

    private final Map<String, Map<String, Object>> folders = new ConcurrentHashMap<>();

    public Map<String, Object> createFolder(String folderName, String parentFolderId, String tenantId, String ownerUserId) {
        String folderId = "FLD-" + UUID.randomUUID().toString().substring(0, 8);
        Map<String, Object> folder = Map.of(
                "folderId", folderId,
                "folderName", folderName,
                "parentFolderId", parentFolderId != null ? parentFolderId : "ROOT",
                "tenantId", tenantId,
                "ownerUserId", ownerUserId,
                "createdAt", Instant.now().toString()
        );
        folders.put(folderId, folder);
        return folder;
    }

    public List<Map<String, Object>> listFolderContents(String parentFolderId, String tenantId) {
        String targetParent = parentFolderId != null ? parentFolderId : "ROOT";
        return folders.values().stream()
                .filter(f -> tenantId.equals(f.get("tenantId")) && targetParent.equals(f.get("parentFolderId")))
                .toList();
    }
}
