package com.smartoffice.record.adapter.web;

import com.smartoffice.record.application.AttachmentService;
import com.smartoffice.record.domain.LetterAttachment;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v2")
public class AttachmentController {

    private final AttachmentService attachmentService;

    public AttachmentController(AttachmentService attachmentService) {
        this.attachmentService = attachmentService;
    }

    public record RequestUploadRequest(@NotBlank String fileName, String contentType,
                                       @Positive long sizeBytes) {
    }

    public record AttachmentResponse(String id, String letterId, String fileName, String contentType,
                                     long sizeBytes, String status, String uploadUrl, String downloadUrl) {
        static AttachmentResponse of(LetterAttachment a, String uploadUrl, String downloadUrl) {
            return new AttachmentResponse(a.id(), a.letterId(), a.fileName(), a.contentType(),
                    a.sizeBytes(), a.status(), uploadUrl, downloadUrl);
        }
    }

    @PostMapping("/letters/{letterId}/attachments")
    @ResponseStatus(HttpStatus.CREATED)
    public AttachmentResponse requestUpload(@PathVariable String letterId,
                                            @Valid @RequestBody RequestUploadRequest request) {
        AttachmentService.UploadTicket ticket = attachmentService.requestUpload(
                letterId, request.fileName(), request.contentType(), request.sizeBytes());
        return AttachmentResponse.of(ticket.attachment(), ticket.uploadUrl(), null);
    }

    @GetMapping("/letters/{letterId}/attachments")
    public List<AttachmentResponse> list(@PathVariable String letterId) {
        return attachmentService.listWithDownloadUrls(letterId).stream()
                .map(d -> AttachmentResponse.of(d.attachment(), null, d.downloadUrl()))
                .toList();
    }

    @PatchMapping("/attachments/{id}/uploaded")
    public AttachmentResponse confirm(@PathVariable String id) {
        return AttachmentResponse.of(attachmentService.confirmUpload(id), null, null);
    }
}
