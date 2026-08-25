package com.smartoffice.record.adapter.web;

import com.smartoffice.record.application.ApprovalWorkflowService;
import com.smartoffice.record.application.LetterPdfService;
import com.smartoffice.record.application.LetterService;
import com.smartoffice.record.domain.ApprovalAction;
import com.smartoffice.record.domain.OfficialLetter;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v2/letters")
public class LetterController {

    private final LetterService letterService;
    private final ApprovalWorkflowService workflowService;
    private final LetterPdfService letterPdfService;

    public LetterController(LetterService letterService, ApprovalWorkflowService workflowService,
                            LetterPdfService letterPdfService) {
        this.letterService = letterService;
        this.workflowService = workflowService;
        this.letterPdfService = letterPdfService;
    }

    public record CreateLetterRequest(@NotBlank String letterType, String subject, String body,
                                      Map<String, Object> attributes) {
    }

    public record UpdateContentRequest(String subject, String body) {
    }

    public record DispatchRequest(List<String> recipientPositionIds, List<String> ccPositionIds) {
    }

    public record LetterResponse(String id, String departmentId, String authorActorId, String letterType,
                                 String subject, String body, String referenceNumber, String status,
                                 boolean urgent, boolean confidential, boolean locked,
                                 Map<String, Object> attributes,
                                 String createdAt, String submittedAt, String submittedAtEthiopian,
                                 String approvedAt, String approvedAtEthiopian,
                                 String dispatchedAt, String dispatchedAtEthiopian) {
        static LetterResponse from(OfficialLetter letter) {
            return new LetterResponse(letter.id(), letter.departmentId(), letter.authorActorId(),
                    letter.letterType(), letter.subject(), letter.body(), letter.referenceNumber(),
                    letter.status(), letter.urgent(), letter.confidential(), letter.locked(),
                    letter.attributes(), letter.createdAt().toString(),
                    letter.submittedAt() == null ? null : letter.submittedAt().toString(),
                    letter.submittedAtEthiopian(),
                    letter.approvedAt() == null ? null : letter.approvedAt().toString(),
                    letter.approvedAtEthiopian(),
                    letter.dispatchedAt() == null ? null : letter.dispatchedAt().toString(),
                    letter.dispatchedAtEthiopian());
        }
    }

    public record ActionResponse(String id, String actorId, String positionId, String action,
                                 String remark, String createdAt, String createdAtEthiopian) {
        static ActionResponse from(ApprovalAction action) {
            return new ActionResponse(action.id(), action.actorId(), action.positionId(), action.action(),
                    action.remark(), action.createdAt().toString(), action.createdAtEthiopian());
        }
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LetterResponse createDraft(@Valid @RequestBody CreateLetterRequest request) {
        return LetterResponse.from(letterService.createDraft(request.letterType(), request.subject(),
                request.body(), request.attributes()));
    }

    @GetMapping("/mine")
    public List<LetterResponse> mine() {
        return letterService.mine().stream().map(LetterResponse::from).toList();
    }

    @GetMapping("/{id}")
    public LetterResponse get(@PathVariable String id) {
        return LetterResponse.from(letterService.get(id));
    }

    @PutMapping("/{id}/content")
    public LetterResponse updateContent(@PathVariable String id,
                                        @RequestBody UpdateContentRequest request) {
        return LetterResponse.from(letterService.updateContent(id, request.subject(), request.body()));
    }

    @PutMapping("/{id}/attributes")
    public LetterResponse updateAttributes(@PathVariable String id,
                                           @RequestBody Map<String, Object> attributes) {
        return LetterResponse.from(letterService.updateAttributes(id, attributes));
    }

    @PatchMapping("/{id}/urgent")
    public LetterResponse markUrgent(@PathVariable String id) {
        return LetterResponse.from(letterService.markUrgent(id));
    }

    @PatchMapping("/{id}/confidential")
    public LetterResponse markConfidential(@PathVariable String id) {
        return LetterResponse.from(letterService.markConfidential(id));
    }

    @PatchMapping("/{id}/lock")
    public LetterResponse lock(@PathVariable String id) {
        return LetterResponse.from(letterService.lock(id));
    }

    @PatchMapping("/{id}/dispatch")
    public LetterResponse dispatch(@PathVariable String id,
                                   @RequestBody(required = false) DispatchRequest request) {
        return LetterResponse.from(workflowService.dispatch(id,
                request == null ? List.of() : request.recipientPositionIds(),
                request == null ? List.of() : request.ccPositionIds()));
    }

    @GetMapping("/{id}/history")
    public List<ActionResponse> history(@PathVariable String id) {
        return letterService.history(id).stream().map(ActionResponse::from).toList();
    }

    @GetMapping(value = "/{id}/pdf", produces = "application/pdf")
    public org.springframework.http.ResponseEntity<byte[]> pdf(@PathVariable String id) {
        byte[] bytes = letterPdfService.render(id);
        return org.springframework.http.ResponseEntity.ok()
                .header("Content-Disposition", "inline; filename=letter-" + id + ".pdf")
                .body(bytes);
    }
}
