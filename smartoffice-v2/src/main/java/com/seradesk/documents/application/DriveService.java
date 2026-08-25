package com.seradesk.documents.application;

import com.seradesk.core.context.RequestContext;
import com.seradesk.core.context.RequestContextHolder;
import com.seradesk.core.error.ForbiddenException;
import com.seradesk.core.error.InvalidRequestException;
import com.seradesk.core.error.NotFoundException;
import com.seradesk.core.outbox.TransactionalOutboxPublisher;
import com.seradesk.core.storage.StorageProviderPort;
import com.seradesk.documents.application.port.DocumentRepositoryPort;
import com.seradesk.documents.application.port.DocumentShareRepositoryPort;
import com.seradesk.documents.application.port.DocumentVersionRepositoryPort;
import com.seradesk.documents.application.port.FolderRepositoryPort;
import com.seradesk.documents.domain.Document;
import com.seradesk.documents.domain.DocumentShare;
import com.seradesk.documents.domain.DocumentVersion;
import com.seradesk.documents.domain.Folder;
import com.seradesk.identity.ActorView;
import com.seradesk.identity.OrgDirectoryApi;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * The document drive: folders, versioned documents whose bytes travel client ↔
 * object storage via presigned URLs, sharing to employees or positions, soft
 * delete/restore, and search. Access = owner, or a share matching one of the
 * actor's identities (employee id or held position id).
 */
@Service
public class DriveService {

    private static final Duration UPLOAD_URL_TTL = Duration.ofMinutes(15);
    private static final Duration DOWNLOAD_URL_TTL = Duration.ofHours(2);

    public static final String EVENT_UPLOADED = "documents.uploaded";
    public static final String EVENT_SHARED = "documents.shared";

    private final FolderRepositoryPort folders;
    private final DocumentRepositoryPort documents;
    private final DocumentVersionRepositoryPort versions;
    private final DocumentShareRepositoryPort shares;
    private final StorageProviderPort storage;
    private final OrgDirectoryApi identity;
    private final TransactionalOutboxPublisher outbox;

    public DriveService(FolderRepositoryPort folders, DocumentRepositoryPort documents,
                        DocumentVersionRepositoryPort versions, DocumentShareRepositoryPort shares,
                        StorageProviderPort storage, OrgDirectoryApi identity,
                        TransactionalOutboxPublisher outbox) {
        this.folders = folders;
        this.documents = documents;
        this.versions = versions;
        this.shares = shares;
        this.storage = storage;
        this.identity = identity;
        this.outbox = outbox;
    }

    public record UploadTicket(Document document, DocumentVersion version, String uploadUrl) {
    }

    public record DocumentView(Document document, DocumentVersion activeVersion, String downloadUrl) {
    }

    /* ---- folders ---- */

    @Transactional
    public Folder createFolder(String parentFolderId, String name) {
        RequestContext context = RequestContextHolder.required();
        String actorId = requireActor(context).actorId();
        if (parentFolderId != null) {
            ownFolder(context.tenantId(), actorId, parentFolderId);
        }
        return folders.save(Folder.create(context.tenantId(), actorId, parentFolderId, name));
    }

    @Transactional(readOnly = true)
    public List<Folder> myFolders(String parentFolderId) {
        RequestContext context = RequestContextHolder.required();
        return folders.findChildren(context.tenantId(), requireActor(context).actorId(), parentFolderId);
    }

    @Transactional
    public Folder deleteFolder(String folderId) {
        RequestContext context = RequestContextHolder.required();
        Folder folder = ownFolder(context.tenantId(), requireActor(context).actorId(), folderId);
        folder.softDelete();
        return folders.save(folder);
    }

    /* ---- documents ---- */

    @Transactional
    public UploadTicket createDocument(String folderId, String name, String contentType, long sizeBytes) {
        RequestContext context = RequestContextHolder.required();
        String actorId = requireActor(context).actorId();
        if (folderId != null) {
            ownFolder(context.tenantId(), actorId, folderId);
        }
        Document document = documents.save(Document.create(context.tenantId(), actorId, folderId, name));
        DocumentVersion version = versions.save(DocumentVersion.request(
                context.tenantId(), document.id(), 1, name, contentType, sizeBytes, actorId));
        return new UploadTicket(document, version,
                storage.presignedUploadUrl(version.storageKey(), UPLOAD_URL_TTL));
    }

    @Transactional
    public UploadTicket addVersion(String documentId, String fileName, String contentType, long sizeBytes) {
        RequestContext context = RequestContextHolder.required();
        String actorId = requireActor(context).actorId();
        Document document = ownDocument(context.tenantId(), actorId, documentId);
        int next = versions.maxVersionNumber(context.tenantId(), documentId) + 1;
        DocumentVersion version = versions.save(DocumentVersion.request(
                context.tenantId(), documentId, next, fileName, contentType, sizeBytes, actorId));
        return new UploadTicket(document, version,
                storage.presignedUploadUrl(version.storageKey(), UPLOAD_URL_TTL));
    }

    @Transactional
    public DocumentVersion confirmUpload(String versionId) {
        RequestContext context = RequestContextHolder.required();
        DocumentVersion version = versions.findById(context.tenantId(), versionId)
                .orElseThrow(() -> NotFoundException.of("version", versionId));
        if (!storage.objectExists(version.storageKey())) {
            throw new InvalidRequestException("upload_not_found_in_storage",
                    "No uploaded object found — upload the file first");
        }
        version.confirmUploaded();
        DocumentVersion saved = versions.save(version);

        Document document = documents.findById(context.tenantId(), version.documentId())
                .orElseThrow(() -> NotFoundException.of("document", version.documentId()));
        document.setActiveVersion(saved.id());
        documents.save(document);

        outbox.stage(EVENT_UPLOADED, "Document", document.id(), Map.of(
                "documentId", document.id(), "versionId", saved.id(),
                "name", document.name(), "versionNumber", saved.versionNumber()));
        return saved;
    }

    @Transactional(readOnly = true)
    public List<DocumentView> myDocuments(String folderId) {
        RequestContext context = RequestContextHolder.required();
        String actorId = requireActor(context).actorId();
        return withUrls(context.tenantId(),
                documents.findInFolder(context.tenantId(), actorId, folderId));
    }

    @Transactional(readOnly = true)
    public List<DocumentView> sharedWithMe() {
        RequestContext context = RequestContextHolder.required();
        ActorView actor = requireActor(context);
        Set<String> subjects = new HashSet<>(List.of(actor.employeeId(), actor.positionId()));
        Set<String> documentIds = new LinkedHashSet<>();
        for (DocumentShare share : shares.findForSubjects(context.tenantId(), subjects)) {
            documentIds.add(share.documentId());
        }
        return withUrls(context.tenantId(), documents.findByIds(context.tenantId(), documentIds));
    }

    @Transactional(readOnly = true)
    public List<DocumentView> search(String query) {
        RequestContext context = RequestContextHolder.required();
        if (query == null || query.isBlank()) {
            return List.of();
        }
        return withUrls(context.tenantId(),
                documents.searchByName(context.tenantId(), requireActor(context).actorId(), query.trim()));
    }

    @Transactional(readOnly = true)
    public String downloadUrl(String documentId) {
        RequestContext context = RequestContextHolder.required();
        ActorView actor = requireActor(context);
        Document document = accessibleDocument(context.tenantId(), actor, documentId);
        if (document.activeVersionId() == null) {
            throw new InvalidRequestException("document_has_no_content", "No uploaded version yet");
        }
        DocumentVersion version = versions.findById(context.tenantId(), document.activeVersionId())
                .orElseThrow(() -> NotFoundException.of("version", document.activeVersionId()));
        return storage.presignedDownloadUrl(version.storageKey(), DOWNLOAD_URL_TTL);
    }

    @Transactional(readOnly = true)
    public List<DocumentVersion> versionsOf(String documentId) {
        RequestContext context = RequestContextHolder.required();
        accessibleDocument(context.tenantId(), requireActor(context), documentId);
        return versions.findByDocument(context.tenantId(), documentId);
    }

    @Transactional
    public Document makeVersionActive(String versionId) {
        RequestContext context = RequestContextHolder.required();
        DocumentVersion version = versions.findById(context.tenantId(), versionId)
                .orElseThrow(() -> NotFoundException.of("version", versionId));
        if (!version.isUploaded()) {
            throw new InvalidRequestException("version_not_uploaded",
                    "Only an uploaded version can be made active");
        }
        Document document = ownDocument(context.tenantId(),
                requireActor(context).actorId(), version.documentId());
        document.setActiveVersion(versionId);
        return documents.save(document);
    }

    @Transactional
    public Document deleteDocument(String documentId) {
        RequestContext context = RequestContextHolder.required();
        Document document = ownDocument(context.tenantId(), requireActor(context).actorId(), documentId);
        document.softDelete();
        return documents.save(document);
    }

    @Transactional
    public Document restoreDocument(String documentId) {
        RequestContext context = RequestContextHolder.required();
        Document document = ownDocument(context.tenantId(), requireActor(context).actorId(), documentId);
        document.restore();
        return documents.save(document);
    }

    @Transactional(readOnly = true)
    public List<DocumentView> trash() {
        RequestContext context = RequestContextHolder.required();
        return withUrls(context.tenantId(),
                documents.findTrashed(context.tenantId(), requireActor(context).actorId()));
    }

    /* ---- sharing ---- */

    @Transactional
    public DocumentShare share(String documentId, String subjectType, String subjectId, String permission) {
        RequestContext context = RequestContextHolder.required();
        String actorId = requireActor(context).actorId();
        ownDocument(context.tenantId(), actorId, documentId);
        DocumentShare share = shares.save(DocumentShare.of(
                context.tenantId(), documentId, subjectType, subjectId, permission, actorId));
        outbox.stage(EVENT_SHARED, "Document", documentId, Map.of(
                "documentId", documentId, "subjectType", subjectType, "subjectId", subjectId,
                "recipientPositionId", DocumentShare.SUBJECT_POSITION.equals(subjectType) ? subjectId : ""));
        return share;
    }

    @Transactional
    public void unshare(String shareId) {
        RequestContext context = RequestContextHolder.required();
        DocumentShare share = shares.findById(context.tenantId(), shareId)
                .orElseThrow(() -> NotFoundException.of("share", shareId));
        ownDocument(context.tenantId(), requireActor(context).actorId(), share.documentId());
        shares.delete(context.tenantId(), shareId);
    }

    @Transactional(readOnly = true)
    public List<DocumentShare> sharesOf(String documentId) {
        RequestContext context = RequestContextHolder.required();
        ownDocument(context.tenantId(), requireActor(context).actorId(), documentId);
        return shares.findByDocument(context.tenantId(), documentId);
    }

    /* ---- helpers ---- */

    private List<DocumentView> withUrls(String tenantId, List<Document> list) {
        List<DocumentView> result = new ArrayList<>();
        for (Document document : list) {
            DocumentVersion active = document.activeVersionId() == null ? null
                    : versions.findById(tenantId, document.activeVersionId()).orElse(null);
            String url = active != null && active.isUploaded()
                    ? storage.presignedDownloadUrl(active.storageKey(), DOWNLOAD_URL_TTL) : null;
            result.add(new DocumentView(document, active, url));
        }
        return result;
    }

    private ActorView requireActor(RequestContext context) {
        String actorId = context.employeePositionId();
        if (actorId == null) {
            throw new InvalidRequestException("current_position_header_required",
                    "The " + RequestContext.HEADER_POSITION_ID + " header is required for drive actions");
        }
        return identity.findActor(actorId)
                .filter(ActorView::active)
                .orElseThrow(() -> new InvalidRequestException("actor_not_active",
                        "The acting position assignment/delegation is not active"));
    }

    private Folder ownFolder(String tenantId, String actorId, String folderId) {
        Folder folder = folders.findById(tenantId, folderId)
                .orElseThrow(() -> NotFoundException.of("folder", folderId));
        if (!folder.ownerActorId().equals(actorId)) {
            throw new ForbiddenException("not_folder_owner", "You do not own this folder");
        }
        return folder;
    }

    private Document ownDocument(String tenantId, String actorId, String documentId) {
        Document document = documents.findById(tenantId, documentId)
                .orElseThrow(() -> NotFoundException.of("document", documentId));
        if (!document.ownerActorId().equals(actorId)) {
            throw new ForbiddenException("not_document_owner", "You do not own this document");
        }
        return document;
    }

    private Document accessibleDocument(String tenantId, ActorView actor, String documentId) {
        Document document = documents.findById(tenantId, documentId)
                .orElseThrow(() -> NotFoundException.of("document", documentId));
        if (document.ownerActorId().equals(actor.actorId())) {
            return document;
        }
        boolean shared = shares.findByDocument(tenantId, documentId).stream()
                .anyMatch(share -> share.subjectId().equals(actor.employeeId())
                        || share.subjectId().equals(actor.positionId()));
        if (!shared) {
            throw new ForbiddenException("document_access_denied",
                    "This document is not shared with you");
        }
        return document;
    }
}
