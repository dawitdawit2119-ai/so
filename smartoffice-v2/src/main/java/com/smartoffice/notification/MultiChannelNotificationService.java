package com.smartoffice.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class MultiChannelNotificationService {

    private static final Logger log = LoggerFactory.getLogger(MultiChannelNotificationService.class);
    private final NotificationService webSocketNotificationService;

    public MultiChannelNotificationService(NotificationService webSocketNotificationService) {
        this.webSocketNotificationService = webSocketNotificationService;
    }

    public void sendMultiChannelNotification(String tenantId, String recipientId, String title, String body, List<String> channels) {
        if (channels.contains("WEBSOCKET")) {
            webSocketNotificationService.sendTenantNotification(tenantId, title, body, "INFO");
        }
        if (channels.contains("SMS")) {
            log.info("[SMS Gateway Dispatch] To: {} | Text: {} - {}", recipientId, title, body);
        }
        if (channels.contains("EMAIL")) {
            log.info("[SMTP Email Dispatch] To: {} | Subject: {} | Body: {}", recipientId, title, body);
        }
        if (channels.contains("PUSH")) {
            log.info("[FCM Push Dispatch] To: {} | Notification: {}", recipientId, title);
        }
    }
}
