package com.seradesk.letters.adapter.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

interface LetterCommentJpaRepository extends JpaRepository<LetterCommentEntity, String> {

    Optional<LetterCommentEntity> findByTenantIdAndId(String tenantId, String id);

    List<LetterCommentEntity> findByTenantIdAndLetterIdOrderByCreatedAt(String tenantId, String letterId);
}
