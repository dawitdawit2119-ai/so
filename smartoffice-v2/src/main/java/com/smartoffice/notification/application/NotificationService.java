package com.smartoffice.notification.application;

import com.smartoffice.kernel.context.RequestContextHolder;
import com.smartoffice.kernel.error.NotFoundException;
import com.smartoffice.notification.application.port.NotificationRepositoryPort;
import com.smartoffice.notification.domain.Notification;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

/**
 * Notification use cases: record an event as a notification (persist + push
 * over STOMP so open browsers update instantly) and serve per-position feeds.
 */
@Service
public class NotificationService {

    private final NotificationRepositoryPort notifications;
    private final SimpMessagingTemplate messagingTemplate;

    public NotificationService(NotificationRepositoryPort notifications,
                               SimpMessagingTemplate messagingTemplate) {
        this.notifications = notifications;
        this.messagingTemplate = messagingTemplate;
    }

    @Transactional
    public Notification record(String tenantId, String recipientPositionId, String eventName,
                               String payloadJson) {
        Notification saved = notifications.save(
                Notification.of(tenantId, recipientPositionId, eventName, payloadJson));
        messagingTemplate.convertAndSend("/topic/tenant/" + tenantId, Map.of(
                "id", saved.id(),
                "eventName", eventName,
                "recipientPositionId", recipientPositionId == null ? "" : recipientPositionId,
                "createdAt", saved.createdAt().toString()));
        return saved;
    }

    @Transactional(readOnly = true)
    public List<Notification> myFeed(String positionId) {
        return notifications.findForPosition(
                RequestContextHolder.required().tenantId(), positionId, 100);
    }

    @Transactional(readOnly = true)
    public long myUnreadCount(String positionId) {
        return notifications.countUnreadForPosition(
                RequestContextHolder.required().tenantId(), positionId);
    }

    @Transactional
    public Notification markRead(String id) {
        String tenantId = RequestContextHolder.required().tenantId();
        Notification notification = notifications.findById(tenantId, id)
                .orElseThrow(() -> NotFoundException.of("notification", id));
        notification.markRead();
        return notifications.save(notification);
    }
}
