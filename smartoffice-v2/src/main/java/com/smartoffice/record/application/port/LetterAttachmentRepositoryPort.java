package com.smartoffice.record.application.port;

import com.smartoffice.record.domain.LetterAttachment;

import java.util.List;
import java.util.Optional;

public interface LetterAttachmentRepositoryPort {

    LetterAttachment save(LetterAttachment attachment);

    Optional<LetterAttachment> findById(String tenantId, String id);

    List<LetterAttachment> findByLetter(String tenantId, String letterId);
}
