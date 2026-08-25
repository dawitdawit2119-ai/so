package com.seradesk.documents.application.port;

import com.seradesk.documents.domain.DocumentVersion;

import java.util.List;
import java.util.Optional;

public interface DocumentVersionRepositoryPort {

    DocumentVersion save(DocumentVersion version);

    Optional<DocumentVersion> findById(String tenantId, String id);

    List<DocumentVersion> findByDocument(String tenantId, String documentId);

    int maxVersionNumber(String tenantId, String documentId);
}
