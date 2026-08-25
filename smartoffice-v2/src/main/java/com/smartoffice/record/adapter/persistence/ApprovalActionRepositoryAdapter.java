package com.smartoffice.record.adapter.persistence;

import com.smartoffice.record.application.port.ApprovalActionRepositoryPort;
import com.smartoffice.record.domain.ApprovalAction;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
class ApprovalActionRepositoryAdapter implements ApprovalActionRepositoryPort {

    private final ApprovalActionJpaRepository repository;

    ApprovalActionRepositoryAdapter(ApprovalActionJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public ApprovalAction save(ApprovalAction action) {
        return repository.save(ApprovalActionEntity.fromDomain(action)).toDomain();
    }

    @Override
    public List<ApprovalAction> findByLetter(String tenantId, String letterId) {
        return repository.findByTenantIdAndLetterIdOrderByCreatedAt(tenantId, letterId).stream()
                .map(ApprovalActionEntity::toDomain).toList();
    }

    @Override
    public java.util.Optional<ApprovalAction> findLatestByLetter(String tenantId, String letterId) {
        return repository.findTopByTenantIdAndLetterIdOrderByCreatedAtDesc(tenantId, letterId)
                .map(ApprovalActionEntity::toDomain);
    }
}
