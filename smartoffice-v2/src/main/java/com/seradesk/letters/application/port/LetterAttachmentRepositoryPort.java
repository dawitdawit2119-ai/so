package com.seradesk.letters.application.port;

import com.seradesk.letters.domain.LetterAttachment;

import java.util.List;
import java.util.Optional;

public interface LetterAttachmentRepositoryPort {

    LetterAttachment save(LetterAttachment attachment);

    Optional<LetterAttachment> findById(String tenantId, String id);

    List<LetterAttachment> findByLetter(String tenantId, String letterId);
}
