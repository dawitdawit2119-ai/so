package com.smartoffice.socialmedia;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class SocialMediaService {

    private final Map<String, Map<String, Object>> posts = new ConcurrentHashMap<>();

    public Map<String, Object> publishPost(String tenantId, String platform, String content, String scheduledTime) {
        String postId = "SMP-" + UUID.randomUUID().toString().substring(0, 8);
        Map<String, Object> post = Map.of(
                "postId", postId,
                "tenantId", tenantId,
                "platform", platform != null ? platform : "TELEGRAM",
                "content", content,
                "status", scheduledTime != null ? "SCHEDULED" : "PUBLISHED",
                "publishedAt", Instant.now().toString()
        );
        posts.put(postId, post);
        return post;
    }
}
