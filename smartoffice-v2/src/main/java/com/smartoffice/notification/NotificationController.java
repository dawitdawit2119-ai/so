package com.smartoffice.notification;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v2/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    public record SendNotificationRequest(String title, String message, String type) {}

    @PostMapping("/send")
    public ResponseEntity<?> sendNotification(
            @RequestBody SendNotificationRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {

        notificationService.sendTenantNotification(tenantId, request.title(), request.message(), request.type());

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Real-time STOMP notification broadcasted to WebSocket subscribers under /topic/tenant/" + tenantId
        ));
    }
}
