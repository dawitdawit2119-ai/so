package com.seradesk.documents.application.port;

import com.seradesk.documents.domain.DocumentShare;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface DocumentShareRepositoryPort {

    DocumentShare save(DocumentShare share);

    Optional<DocumentShare> findById(String tenantId, String id);

    void delete(String tenantId, String id);

    List<DocumentShare> findByDocument(String tenantId, String documentId);

    /** All shares whose subject id is one of the actor's identities (employee + position). */
    List<DocumentShare> findForSubjects(String tenantId, Collection<String> subjectIds);
}
