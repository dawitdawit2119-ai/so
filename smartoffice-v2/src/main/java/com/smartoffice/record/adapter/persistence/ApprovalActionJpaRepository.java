package com.smartoffice.record.adapter.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ApprovalActionJpaRepository extends JpaRepository<ApprovalActionEntity, String> {

    List<ApprovalActionEntity> findByTenantIdAndLetterIdOrderByCreatedAt(String tenantId, String letterId);

    java.util.Optional<ApprovalActionEntity> findTopByTenantIdAndLetterIdOrderByCreatedAtDesc(
            String tenantId, String letterId);
}
