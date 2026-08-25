package com.seradesk.documents;

import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class DocumentStorageLimitService {

    private final Map<String, Long> userStorageUsage = new ConcurrentHashMap<>();
    private final long DEFAULT_USER_QUOTA_BYTES = 5L * 1024 * 1024 * 1024; // 5 GB default quota

    public boolean canUpload(String userId, long requestedFileSizeBytes) {
        long currentUsage = userStorageUsage.getOrDefault(userId, 0L);
        return (currentUsage + requestedFileSizeBytes) <= DEFAULT_USER_QUOTA_BYTES;
    }

    public void incrementUsage(String userId, long fileSizeBytes) {
        userStorageUsage.merge(userId, fileSizeBytes, Long::sum);
    }
}
