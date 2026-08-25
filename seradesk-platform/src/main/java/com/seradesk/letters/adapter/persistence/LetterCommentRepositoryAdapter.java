package com.seradesk.letters.adapter.persistence;

import com.seradesk.letters.application.port.LetterCommentRepositoryPort;
import com.seradesk.letters.domain.LetterComment;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
class LetterCommentRepositoryAdapter implements LetterCommentRepositoryPort {

    private final LetterCommentJpaRepository repository;

    LetterCommentRepositoryAdapter(LetterCommentJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public LetterComment save(LetterComment comment) {
        return repository.save(LetterCommentEntity.fromDomain(comment)).toDomain();
    }

    @Override
    public Optional<LetterComment> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(LetterCommentEntity::toDomain);
    }

    @Override
    public List<LetterComment> findByLetter(String tenantId, String letterId) {
        return repository.findByTenantIdAndLetterIdOrderByCreatedAt(tenantId, letterId).stream()
                .map(LetterCommentEntity::toDomain).toList();
    }
}
