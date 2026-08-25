package com.smartoffice.record.adapter.persistence;

import com.smartoffice.record.application.port.ApprovalFlowRepositoryPort;
import com.smartoffice.record.domain.ApprovalFlow;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
class ApprovalFlowRepositoryAdapter implements ApprovalFlowRepositoryPort {

    private final ApprovalFlowJpaRepository repository;

    ApprovalFlowRepositoryAdapter(ApprovalFlowJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public ApprovalFlow save(ApprovalFlow flow) {
        return repository.save(ApprovalFlowEntity.fromDomain(flow)).toDomain();
    }

    @Override
    public Optional<ApprovalFlow> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(ApprovalFlowEntity::toDomain);
    }

    @Override
    public Optional<ApprovalFlow> findActiveByLetter(String tenantId, String letterId) {
        return repository.findByTenantIdAndLetterIdAndActiveTrue(tenantId, letterId)
                .map(ApprovalFlowEntity::toDomain);
    }

    @Override
    public List<ApprovalFlow> findActiveByApproverPosition(String tenantId, String positionId) {
        return repository.findByTenantIdAndCurrentApproverPositionIdAndActiveTrueOrderByCreatedAt(
                        tenantId, positionId).stream()
                .map(ApprovalFlowEntity::toDomain).toList();
    }

    @Override
    public List<ApprovalFlow> findAllActive() {
        return repository.findByActiveTrue().stream().map(ApprovalFlowEntity::toDomain).toList();
    }
}
