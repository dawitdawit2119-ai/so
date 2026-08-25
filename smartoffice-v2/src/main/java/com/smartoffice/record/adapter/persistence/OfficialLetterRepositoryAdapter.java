package com.smartoffice.record.adapter.persistence;

import com.smartoffice.record.application.port.OfficialLetterRepositoryPort;
import com.smartoffice.record.domain.OfficialLetter;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
class OfficialLetterRepositoryAdapter implements OfficialLetterRepositoryPort {

    private final OfficialLetterJpaRepository repository;

    OfficialLetterRepositoryAdapter(OfficialLetterJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public OfficialLetter save(OfficialLetter letter) {
        return repository.save(OfficialLetterEntity.fromDomain(letter)).toDomain();
    }

    @Override
    public Optional<OfficialLetter> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(OfficialLetterEntity::toDomain);
    }

    @Override
    public List<OfficialLetter> findByAuthorActor(String tenantId, String authorActorId) {
        return repository.findByTenantIdAndAuthorActorIdOrderByCreatedAtDesc(tenantId, authorActorId).stream()
                .map(OfficialLetterEntity::toDomain).toList();
    }
}
