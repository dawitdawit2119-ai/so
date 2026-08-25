package com.smartoffice.record.application;

import com.smartoffice.kernel.context.RequestContext;
import com.smartoffice.kernel.context.RequestContextHolder;
import com.smartoffice.kernel.error.InvalidRequestException;
import com.smartoffice.kernel.error.NotFoundException;
import com.smartoffice.kernel.storage.StorageProviderPort;
import com.smartoffice.record.application.port.LetterAttachmentRepositoryPort;
import com.smartoffice.record.domain.LetterAttachment;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.List;

/**
 * Letter attachments: bytes go straight between client and object storage via
 * presigned URLs; the platform tracks metadata and confirms uploads against
 * the store — a confirmation for an object that never arrived is rejected.
 */
@Service
public class AttachmentService {

    private static final Duration UPLOAD_URL_TTL = Duration.ofMinutes(15);
    private static final Duration DOWNLOAD_URL_TTL = Duration.ofMinutes(60);

    private final LetterAttachmentRepositoryPort attachments;
    private final StorageProviderPort storage;
    private final LetterService letterService;

    public AttachmentService(LetterAttachmentRepositoryPort attachments, StorageProviderPort storage,
                             LetterService letterService) {
        this.attachments = attachments;
        this.storage = storage;
        this.letterService = letterService;
    }

    public record UploadTicket(LetterAttachment attachment, String uploadUrl) {
    }

    public record DownloadableAttachment(LetterAttachment attachment, String downloadUrl) {
    }

    @Transactional
    public UploadTicket requestUpload(String letterId, String fileName, String contentType, long sizeBytes) {
        RequestContext context = RequestContextHolder.required();
        letterService.requireActor(context);
        letterService.get(letterId);

        LetterAttachment attachment = attachments.save(LetterAttachment.request(
                context.tenantId(), letterId, fileName, contentType, sizeBytes,
                context.employeePositionId()));
        String uploadUrl = storage.presignedUploadUrl(attachment.storageKey(), UPLOAD_URL_TTL);
        return new UploadTicket(attachment, uploadUrl);
    }

    @Transactional
    public LetterAttachment confirmUpload(String attachmentId) {
        String tenantId = RequestContextHolder.required().tenantId();
        LetterAttachment attachment = attachments.findById(tenantId, attachmentId)
                .orElseThrow(() -> NotFoundException.of("attachment", attachmentId));
        if (!storage.objectExists(attachment.storageKey())) {
            throw new InvalidRequestException("upload_not_found_in_storage",
                    "No uploaded object found for this attachment — upload the file first");
        }
        attachment.confirmUploaded();
        return attachments.save(attachment);
    }

    @Transactional(readOnly = true)
    public List<DownloadableAttachment> listWithDownloadUrls(String letterId) {
        String tenantId = RequestContextHolder.required().tenantId();
        letterService.get(letterId);
        return attachments.findByLetter(tenantId, letterId).stream()
                .map(a -> new DownloadableAttachment(a,
                        a.isUploaded() ? storage.presignedDownloadUrl(a.storageKey(), DOWNLOAD_URL_TTL) : null))
                .toList();
    }
}
