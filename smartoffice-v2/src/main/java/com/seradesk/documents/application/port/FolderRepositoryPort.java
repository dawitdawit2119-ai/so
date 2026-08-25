package com.seradesk.documents.application.port;

import com.seradesk.documents.domain.Folder;

import java.util.List;
import java.util.Optional;

public interface FolderRepositoryPort {

    Folder save(Folder folder);

    Optional<Folder> findById(String tenantId, String id);

    /** Owner's non-trashed folders under a parent (null = drive root). */
    List<Folder> findChildren(String tenantId, String ownerActorId, String parentFolderId);
}
