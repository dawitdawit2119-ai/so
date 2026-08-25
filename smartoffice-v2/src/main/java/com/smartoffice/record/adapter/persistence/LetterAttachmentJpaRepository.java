package com.smartoffice.record.adapter.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LetterAttachmentJpaRepository extends JpaRepository<LetterAttachmentEntity, String> {

    Optional<LetterAttachmentEntity> findByTenantIdAndId(String tenantId, String id);

    List<LetterAttachmentEntity> findByTenantIdAndLetterIdOrderByCreatedAt(String tenantId, String letterId);
}
