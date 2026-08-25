package com.smartoffice.record.application.port;

import com.smartoffice.record.domain.OfficialLetter;

import java.util.List;
import java.util.Optional;

public interface OfficialLetterRepositoryPort {

    OfficialLetter save(OfficialLetter letter);

    Optional<OfficialLetter> findById(String tenantId, String id);

    List<OfficialLetter> findByAuthorActor(String tenantId, String authorActorId);
}
