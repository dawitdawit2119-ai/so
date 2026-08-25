package com.seradesk.documents.application.port;

import com.seradesk.documents.domain.Document;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface DocumentRepositoryPort {

    Document save(Document document);

    Optional<Document> findById(String tenantId, String id);

    /** Owner's non-trashed documents in a folder (null = drive root). */
    List<Document> findInFolder(String tenantId, String ownerActorId, String folderId);

    List<Document> findTrashed(String tenantId, String ownerActorId);

    List<Document> findByIds(String tenantId, Collection<String> ids);

    /** Case-insensitive name search over the owner's non-trashed documents. */
    List<Document> searchByName(String tenantId, String ownerActorId, String query);
}
