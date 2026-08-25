package com.smartoffice.notification.adapter.persistence;

import com.smartoffice.notification.application.port.NotificationRepositoryPort;
import com.smartoffice.notification.domain.Notification;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
class NotificationRepositoryAdapter implements NotificationRepositoryPort {

    private final NotificationJpaRepository repository;

    NotificationRepositoryAdapter(NotificationJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public Notification save(Notification notification) {
        return repository.save(NotificationEntity.fromDomain(notification)).toDomain();
    }

    @Override
    public Optional<Notification> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(NotificationEntity::toDomain);
    }

    @Override
    public List<Notification> findForPosition(String tenantId, String positionId, int limit) {
        return repository.findForPosition(tenantId, positionId, PageRequest.of(0, limit)).stream()
                .map(NotificationEntity::toDomain).toList();
    }

    @Override
    public long countUnreadForPosition(String tenantId, String positionId) {
        return repository.countUnreadForPosition(tenantId, positionId);
    }
}
