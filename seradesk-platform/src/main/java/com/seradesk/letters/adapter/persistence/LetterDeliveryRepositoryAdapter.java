package com.seradesk.letters.adapter.persistence;

import com.seradesk.letters.application.port.LetterDeliveryRepositoryPort;
import com.seradesk.letters.domain.LetterDelivery;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
class LetterDeliveryRepositoryAdapter implements LetterDeliveryRepositoryPort {

    private final LetterDeliveryJpaRepository repository;

    LetterDeliveryRepositoryAdapter(LetterDeliveryJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public LetterDelivery save(LetterDelivery delivery) {
        return repository.save(LetterDeliveryEntity.fromDomain(delivery)).toDomain();
    }

    @Override
    public Optional<LetterDelivery> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(LetterDeliveryEntity::toDomain);
    }

    @Override
    public List<LetterDelivery> findByRecipientPosition(String tenantId, String recipientPositionId,
                                                        String channel) {
        List<LetterDeliveryEntity> entities = channel == null
                ? repository.findByTenantIdAndRecipientPositionIdOrderByCreatedAtDesc(tenantId, recipientPositionId)
                : repository.findByTenantIdAndRecipientPositionIdAndChannelOrderByCreatedAtDesc(
                        tenantId, recipientPositionId, channel);
        return entities.stream().map(LetterDeliveryEntity::toDomain).toList();
    }

    @Override
    public List<LetterDelivery> findByLetter(String tenantId, String letterId) {
        return repository.findByTenantIdAndLetterIdOrderByCreatedAt(tenantId, letterId).stream()
                .map(LetterDeliveryEntity::toDomain).toList();
    }

    @Override
    public List<LetterDelivery> findByParentDelivery(String tenantId, String parentDeliveryId) {
        return repository.findByTenantIdAndParentDeliveryId(tenantId, parentDeliveryId).stream()
                .map(LetterDeliveryEntity::toDomain).toList();
    }
}
