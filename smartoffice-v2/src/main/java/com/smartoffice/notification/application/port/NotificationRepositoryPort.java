package com.smartoffice.notification.application.port;

import com.smartoffice.notification.domain.Notification;

import java.util.List;
import java.util.Optional;

public interface NotificationRepositoryPort {

    Notification save(Notification notification);

    Optional<Notification> findById(String tenantId, String id);

    /** Notifications addressed to a position plus tenant-wide ones, newest first. */
    List<Notification> findForPosition(String tenantId, String positionId, int limit);

    long countUnreadForPosition(String tenantId, String positionId);
}
