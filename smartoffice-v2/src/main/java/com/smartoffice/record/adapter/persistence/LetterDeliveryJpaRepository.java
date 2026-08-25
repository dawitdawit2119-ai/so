package com.smartoffice.record.adapter.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LetterDeliveryJpaRepository extends JpaRepository<LetterDeliveryEntity, String> {

    Optional<LetterDeliveryEntity> findByTenantIdAndId(String tenantId, String id);

    List<LetterDeliveryEntity> findByTenantIdAndRecipientPositionIdOrderByCreatedAtDesc(
            String tenantId, String recipientPositionId);

    List<LetterDeliveryEntity> findByTenantIdAndRecipientPositionIdAndChannelOrderByCreatedAtDesc(
            String tenantId, String recipientPositionId, String channel);

    List<LetterDeliveryEntity> findByTenantIdAndLetterIdOrderByCreatedAt(String tenantId, String letterId);

    List<LetterDeliveryEntity> findByTenantIdAndParentDeliveryId(String tenantId, String parentDeliveryId);
}
