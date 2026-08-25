package com.seradesk.letters.application.port;

import com.seradesk.letters.domain.LetterComment;

import java.util.List;
import java.util.Optional;

public interface LetterCommentRepositoryPort {

    LetterComment save(LetterComment comment);

    Optional<LetterComment> findById(String tenantId, String id);

    List<LetterComment> findByLetter(String tenantId, String letterId);
}
