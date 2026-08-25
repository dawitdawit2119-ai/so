package com.smartoffice.notification;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;

@Service
public class NotificationService {

    private final SimpMessagingTemplate messagingTemplate;

    public NotificationService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void sendTenantNotification(String tenantId, String title, String message, String type) {
        Map<String, Object> payload = Map.of(
                "title", title,
                "message", message,
                "type", type,
                "tenantId", tenantId,
                "timestamp", Instant.now().toString()
        );

        // Push real-time notification to tenant topic /topic/tenant/{tenantId}
        messagingTemplate.convertAndSend("/topic/tenant/" + tenantId, payload);
    }
}
