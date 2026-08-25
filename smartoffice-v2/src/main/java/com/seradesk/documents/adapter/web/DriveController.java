package com.seradesk.documents.adapter.web;

import com.seradesk.documents.application.DriveService;
import com.seradesk.documents.domain.Document;
import com.seradesk.documents.domain.DocumentShare;
import com.seradesk.documents.domain.DocumentVersion;
import com.seradesk.documents.domain.Folder;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v2/documents")
public class DriveController {

    private final DriveService driveService;

    public DriveController(DriveService driveService) {
        this.driveService = driveService;
    }

    public record CreateFolderRequest(String parentFolderId, @NotBlank String name) {
    }

    public record UploadRequest(String folderId, @NotBlank String name, String contentType,
                                @Positive long sizeBytes) {
    }

    public record AddVersionRequest(@NotBlank String fileName, String contentType,
                                    @Positive long sizeBytes) {
    }

    public record ShareRequest(@NotBlank String subjectType, @NotBlank String subjectId,
                               String permission) {
    }

    public record FolderResponse(String id, String parentFolderId, String name) {
        static FolderResponse from(Folder folder) {
            return new FolderResponse(folder.id(), folder.parentFolderId(), folder.name());
        }
    }

    public record DocumentResponse(String id, String folderId, String name, String status,
                                   Integer versionNumber, Long sizeBytes, String contentType,
                                   String downloadUrl, String updatedAt) {
        static DocumentResponse from(DriveService.DocumentView view) {
            Document document = view.document();
            DocumentVersion active = view.activeVersion();
            return new DocumentResponse(document.id(), document.folderId(), document.name(),
                    active == null ? "EMPTY" : active.status(),
                    active == null ? null : active.versionNumber(),
                    active == null ? null : active.sizeBytes(),
                    active == null ? null : active.contentType(),
                    view.downloadUrl(), document.updatedAt().toString());
        }
    }

    public record VersionResponse(String id, int versionNumber, String status, long sizeBytes,
                                  String contentType, String createdAt) {
        static VersionResponse from(DocumentVersion version) {
            return new VersionResponse(version.id(), version.versionNumber(), version.status(),
                    version.sizeBytes(), version.contentType(), version.createdAt().toString());
        }
    }

    public record UploadTicketResponse(DocumentResponse document, String versionId, String uploadUrl) {
    }

    public record ShareResponse(String id, String subjectType, String subjectId, String permission) {
        static ShareResponse from(DocumentShare share) {
            return new ShareResponse(share.id(), share.subjectType(), share.subjectId(),
                    share.permission());
        }
    }

    /* ---- folders ---- */

    @PostMapping("/folders")
    @ResponseStatus(HttpStatus.CREATED)
    public FolderResponse createFolder(@Valid @RequestBody CreateFolderRequest request) {
        return FolderResponse.from(driveService.createFolder(request.parentFolderId(), request.name()));
    }

    @GetMapping("/folders")
    public List<FolderResponse> myFolders(@RequestParam(required = false) String parentFolderId) {
        return driveService.myFolders(parentFolderId).stream().map(FolderResponse::from).toList();
    }

    @DeleteMapping("/folders/{id}")
    public FolderResponse deleteFolder(@PathVariable String id) {
        return FolderResponse.from(driveService.deleteFolder(id));
    }

    /* ---- documents ---- */

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UploadTicketResponse upload(@Valid @RequestBody UploadRequest request) {
        DriveService.UploadTicket ticket = driveService.createDocument(
                request.folderId(), request.name(), request.contentType(), request.sizeBytes());
        return new UploadTicketResponse(
                DocumentResponse.from(new DriveService.DocumentView(ticket.document(), null, null)),
                ticket.version().id(), ticket.uploadUrl());
    }

    @PostMapping("/{id}/versions")
    @ResponseStatus(HttpStatus.CREATED)
    public UploadTicketResponse addVersion(@PathVariable String id,
                                           @Valid @RequestBody AddVersionRequest request) {
        DriveService.UploadTicket ticket = driveService.addVersion(
                id, request.fileName(), request.contentType(), request.sizeBytes());
        return new UploadTicketResponse(
                DocumentResponse.from(new DriveService.DocumentView(ticket.document(), null, null)),
                ticket.version().id(), ticket.uploadUrl());
    }

    @PatchMapping("/versions/{versionId}/uploaded")
    public VersionResponse confirm(@PathVariable String versionId) {
        return VersionResponse.from(driveService.confirmUpload(versionId));
    }

    @PatchMapping("/versions/{versionId}/make-active")
    public Map<String, String> makeActive(@PathVariable String versionId) {
        Document document = driveService.makeVersionActive(versionId);
        return Map.of("documentId", document.id(), "activeVersionId", document.activeVersionId());
    }

    @GetMapping("/my")
    public List<DocumentResponse> myDocuments(@RequestParam(required = false) String folderId) {
        return driveService.myDocuments(folderId).stream().map(DocumentResponse::from).toList();
    }

    @GetMapping("/shared-with-me")
    public List<DocumentResponse> sharedWithMe() {
        return driveService.sharedWithMe().stream().map(DocumentResponse::from).toList();
    }

    @GetMapping("/search")
    public List<DocumentResponse> search(@RequestParam String q) {
        return driveService.search(q).stream().map(DocumentResponse::from).toList();
    }

    @GetMapping("/trash")
    public List<DocumentResponse> trash() {
        return driveService.trash().stream().map(DocumentResponse::from).toList();
    }

    @GetMapping("/{id}/download-url")
    public Map<String, String> downloadUrl(@PathVariable String id) {
        return Map.of("url", driveService.downloadUrl(id));
    }

    @GetMapping("/{id}/versions")
    public List<VersionResponse> versions(@PathVariable String id) {
        return driveService.versionsOf(id).stream().map(VersionResponse::from).toList();
    }

    @DeleteMapping("/{id}")
    public Map<String, String> delete(@PathVariable String id) {
        driveService.deleteDocument(id);
        return Map.of("status", "TRASHED");
    }

    @PatchMapping("/{id}/restore")
    public Map<String, String> restore(@PathVariable String id) {
        driveService.restoreDocument(id);
        return Map.of("status", "RESTORED");
    }

    /* ---- sharing ---- */

    @PostMapping("/{id}/shares")
    @ResponseStatus(HttpStatus.CREATED)
    public ShareResponse share(@PathVariable String id, @Valid @RequestBody ShareRequest request) {
        return ShareResponse.from(driveService.share(id, request.subjectType(), request.subjectId(),
                request.permission()));
    }

    @GetMapping("/{id}/shares")
    public List<ShareResponse> shares(@PathVariable String id) {
        return driveService.sharesOf(id).stream().map(ShareResponse::from).toList();
    }

    @DeleteMapping("/shares/{shareId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unshare(@PathVariable String shareId) {
        driveService.unshare(shareId);
    }
}
