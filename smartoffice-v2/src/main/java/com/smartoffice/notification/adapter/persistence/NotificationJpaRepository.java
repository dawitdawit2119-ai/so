package com.smartoffice.notification.adapter.persistence;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface NotificationJpaRepository extends JpaRepository<NotificationEntity, String> {

    Optional<NotificationEntity> findByTenantIdAndId(String tenantId, String id);

    @Query("""
            SELECT n FROM NotificationEntity n
            WHERE n.tenantId = :tenantId
              AND (n.recipientPositionId = :positionId OR n.recipientPositionId IS NULL)
            ORDER BY n.createdAt DESC
            """)
    List<NotificationEntity> findForPosition(@Param("tenantId") String tenantId,
                                             @Param("positionId") String positionId,
                                             Pageable pageable);

    @Query("""
            SELECT COUNT(n) FROM NotificationEntity n
            WHERE n.tenantId = :tenantId AND n.read = false
              AND (n.recipientPositionId = :positionId OR n.recipientPositionId IS NULL)
            """)
    long countUnreadForPosition(@Param("tenantId") String tenantId,
                                @Param("positionId") String positionId);
}
