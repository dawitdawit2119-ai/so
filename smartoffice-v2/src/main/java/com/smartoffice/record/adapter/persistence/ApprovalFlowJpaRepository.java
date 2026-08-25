package com.smartoffice.record.adapter.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ApprovalFlowJpaRepository extends JpaRepository<ApprovalFlowEntity, String> {

    Optional<ApprovalFlowEntity> findByTenantIdAndId(String tenantId, String id);

    Optional<ApprovalFlowEntity> findByTenantIdAndLetterIdAndActiveTrue(String tenantId, String letterId);

    List<ApprovalFlowEntity> findByTenantIdAndCurrentApproverPositionIdAndActiveTrueOrderByCreatedAt(
            String tenantId, String positionId);

    List<ApprovalFlowEntity> findByActiveTrue();
}
