package com.smartoffice.record.adapter.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OfficialLetterJpaRepository extends JpaRepository<OfficialLetterEntity, String> {

    Optional<OfficialLetterEntity> findByTenantIdAndId(String tenantId, String id);

    List<OfficialLetterEntity> findByTenantIdAndAuthorActorIdOrderByCreatedAtDesc(String tenantId,
                                                                                 String authorActorId);
}
