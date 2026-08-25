package com.seradesk.letters.adapter.persistence;

import com.seradesk.letters.application.port.LetterAttachmentRepositoryPort;
import com.seradesk.letters.domain.LetterAttachment;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
class LetterAttachmentRepositoryAdapter implements LetterAttachmentRepositoryPort {

    private final LetterAttachmentJpaRepository repository;

    LetterAttachmentRepositoryAdapter(LetterAttachmentJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public LetterAttachment save(LetterAttachment attachment) {
        return repository.save(LetterAttachmentEntity.fromDomain(attachment)).toDomain();
    }

    @Override
    public Optional<LetterAttachment> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(LetterAttachmentEntity::toDomain);
    }

    @Override
    public List<LetterAttachment> findByLetter(String tenantId, String letterId) {
        return repository.findByTenantIdAndLetterIdOrderByCreatedAt(tenantId, letterId).stream()
                .map(LetterAttachmentEntity::toDomain).toList();
    }
}
