package com.smartoffice.record;

import com.smartoffice.kernel.abac.ABACEvaluator;
import com.smartoffice.kernel.outbox.TransactionalOutboxPublisher;
import com.smartoffice.kernel.plugin.PluginRegistry;
import com.smartoffice.kernel.qrcode.QrCodeService;
import com.smartoffice.kernel.schema.SchemaRegistry;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v2/records")
public class RecordController {

    private final SchemaRegistry schemaRegistry;
    private final PluginRegistry pluginRegistry;
    private final TransactionalOutboxPublisher outboxPublisher;
    private final ABACEvaluator abacEvaluator;
    private final RecordNumberingService numberingService;
    private final RecordTemplateService templateService;
    private final RecordRoutingService routingService;
    private final RecordSignatureService signatureService;
    private final RecordWorkflowService recordWorkflowService;
    private final RecordSendingPolicyService policyService;
    private final RecordEscalationService escalationService;
    private final RecordReportService reportService;
    private final RecordCommonRemarkService remarkService;
    private final EthiopianDateConverter ethiopianDateConverter;
    private final LetterPdfRenderService pdfRenderService;
    private final RecordTeamSubmissionService teamSubmissionService;
    private final RecordTagService tagService;
    private final MezgebAuditService auditService;
    private final QrCodeService qrCodeService;

    public RecordController(
            SchemaRegistry schemaRegistry,
            PluginRegistry pluginRegistry,
            TransactionalOutboxPublisher outboxPublisher,
            ABACEvaluator abacEvaluator,
            RecordNumberingService numberingService,
            RecordTemplateService templateService,
            RecordRoutingService routingService,
            RecordSignatureService signatureService,
            RecordWorkflowService recordWorkflowService,
            RecordSendingPolicyService policyService,
            RecordEscalationService escalationService,
            RecordReportService reportService,
            RecordCommonRemarkService remarkService,
            EthiopianDateConverter ethiopianDateConverter,
            LetterPdfRenderService pdfRenderService,
            RecordTeamSubmissionService teamSubmissionService,
            RecordTagService tagService,
            MezgebAuditService auditService,
            QrCodeService qrCodeService) {
        this.schemaRegistry = schemaRegistry;
        this.pluginRegistry = pluginRegistry;
        this.outboxPublisher = outboxPublisher;
        this.abacEvaluator = abacEvaluator;
        this.numberingService = numberingService;
        this.templateService = templateService;
        this.routingService = routingService;
        this.signatureService = signatureService;
        this.recordWorkflowService = recordWorkflowService;
        this.policyService = policyService;
        this.escalationService = escalationService;
        this.reportService = reportService;
        this.remarkService = remarkService;
        this.ethiopianDateConverter = ethiopianDateConverter;
        this.pdfRenderService = pdfRenderService;
        this.teamSubmissionService = teamSubmissionService;
        this.tagService = tagService;
        this.auditService = auditService;
        this.qrCodeService = qrCodeService;
    }

    public record SubmitRecordRequest(
            String title,
            String recipient,
            String senderUnitId,
            String targetUnitId,
            String prefix,
            String suffix,
            boolean isSecured,
            boolean isUrgent,
            boolean skipOneLevel,
            String preferredLanguage,
            List<String> tags,
            Map<String, Object> layoutOverrides,
            Map<String, Object> attributes
    ) {}

    public record RenderLetterPdfRequest(String referenceNumber, String senderName, String recipientName, String subject, String bodyHtml, String language, String headerHtml, String footerHtml, String sealUrl) {}
    public record TeamSubmissionRequest(String title, List<String> teamMemberUserIds) {}
    public record ForwardRecordRequest(String recordId, String targetUnitId, String targetPositionId, String remark) {}
    public record CommentRequest(String recordId, String comment) {}
    public record SignRecordRequest(String recordId, String signatureHash) {}
    public record StampRecordRequest(String recordId, String stampType, String officialUnitId) {}
    public record IncomingRecordRequest(String recordId, String receivingUnitId, String senderInfo) {}
    public record OutgoingRecordRequest(String recordId, String sendingUnitId, List<String> receivers) {}
    public record ArchiveRecordRequest(String boxId, String recordId) {}
    public record EscalateRecordRequest(String recordId, String currentPositionId, String supervisorPositionId, String reason) {}

    @PostMapping
    public ResponseEntity<?> submitRecord(
            @RequestBody SubmitRecordRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId,
            @RequestHeader(value = "x-user-id", defaultValue = "user-123") String userId) {

        if (request.senderUnitId() != null && request.targetUnitId() != null) {
            if (!policyService.isSendingAllowed(tenantId, request.senderUnitId(), request.targetUnitId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("message", "Sending policy rule forbids unit '" + request.senderUnitId() + "' from sending directly to '" + request.targetUnitId() + "'"));
            }
        }

        SchemaRegistry.ValidationResult validation = schemaRegistry.validate(tenantId, "Record", request.attributes());
        if (!validation.isValid()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Dynamic schema validation failed", "error", validation.errorMsg()));
        }

        String referenceNumber = numberingService.generateRecordNumber(tenantId, request.prefix(), request.suffix());
        String amharicSubmittedDate = ethiopianDateConverter.toAmharicDate(LocalDate.now());

        Map<String, Object> record = new HashMap<>();
        record.put("id", "REC-" + System.currentTimeMillis());
        record.put("referenceNumber", referenceNumber);
        record.put("title", request.title());
        record.put("recipient", request.recipient());
        record.put("tenantId", tenantId);
        record.put("isSecured", request.isSecured());
        record.put("isUrgent", request.isUrgent());
        record.put("skipOneLevel", request.skipOneLevel());
        record.put("preferredLanguage", request.preferredLanguage() != null ? request.preferredLanguage() : "AMHARIC");
        record.put("submittedDate", Instant.now().toString());
        record.put("amharicSubmittedDate", amharicSubmittedDate);
        record.put("layoutSnapshot", request.layoutOverrides() != null ? request.layoutOverrides() : Map.of());
        record.put("attributes", validation.data());
        record.put("createdAt", Instant.now().toString());

        if (request.tags() != null) {
            tagService.tagRecord((String) record.get("id"), request.tags());
        }

        auditService.logAuditEntry(tenantId, userId, "RECORD_SUBMITTED", (String) record.get("id"), "127.0.0.1");
        pluginRegistry.executeHooks("ON_RECORD_CREATED", record, tenantId);

        TransactionalOutboxPublisher.DomainEvent outboxEvent = outboxPublisher.stageEvent(
                "RecordCreatedEvent",
                (String) record.get("id"),
                tenantId,
                record
        );

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Record created with reference number " + referenceNumber + " and Ethiopian date " + amharicSubmittedDate,
                "record", record,
                "outboxEventId", outboxEvent.id()
        ));
    }

    @PostMapping("/render-pdf")
    public ResponseEntity<?> renderLetterPdf(@RequestBody RenderLetterPdfRequest request, @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {
        Map<String, Object> qr = qrCodeService.generateVerificationQrCode("REC-99", request.referenceNumber(), tenantId);
        Map<String, Object> renderPayload = pdfRenderService.renderLetterPdf(
                request.referenceNumber(), request.senderName(), request.recipientName(), request.subject(), request.bodyHtml(),
                request.language(), request.headerHtml(), request.footerHtml(), (String) qr.get("qrCodeDataUri"), request.sealUrl()
        );
        return ResponseEntity.ok(Map.of("success", true, "pdfRender", renderPayload));
    }

    @PostMapping("/team-submissions")
    public ResponseEntity<?> initiateTeamSubmission(
            @RequestBody TeamSubmissionRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId,
            @RequestHeader(value = "x-user-id", defaultValue = "user-123") String userId) {

        Map<String, Object> teamSub = teamSubmissionService.initiateTeamSubmission(request.title(), userId, request.teamMemberUserIds(), tenantId);
        return ResponseEntity.ok(Map.of("success", true, "message", "Collaborative team joint record submission initiated", "teamSubmission", teamSub));
    }

    @PostMapping("/forward")
    public ResponseEntity<?> forwardRecord(@RequestBody ForwardRecordRequest request, @RequestHeader(value = "x-user-id", defaultValue = "user-123") String userId) {
        routingService.forwardRecord(request.recordId(), userId, request.targetUnitId(), request.targetPositionId(), request.remark());
        return ResponseEntity.ok(Map.of("success", true, "message", "Record forwarded successfully"));
    }

    @PostMapping("/comments")
    public ResponseEntity<?> addComment(@RequestBody CommentRequest request, @RequestHeader(value = "x-user-id", defaultValue = "user-123") String userId) {
        routingService.addCollaboratorComment(request.recordId(), userId, request.comment());
        return ResponseEntity.ok(Map.of("success", true, "message", "Collaborator comment added"));
    }

    @PostMapping("/sign")
    public ResponseEntity<?> signRecord(@RequestBody SignRecordRequest request, @RequestHeader(value = "x-user-id", defaultValue = "user-123") String userId) {
        Map<String, Object> signature = signatureService.signRecord(request.recordId(), userId, request.signatureHash());
        return ResponseEntity.ok(Map.of("success", true, "message", "Record digitally signed", "signature", signature));
    }

    @PostMapping("/stamp")
    public ResponseEntity<?> applyStamp(@RequestBody StampRecordRequest request) {
        Map<String, Object> stamp = signatureService.applyStamp(request.recordId(), request.stampType(), request.officialUnitId());
        return ResponseEntity.ok(Map.of("success", true, "message", "Official seal applied", "stamp", stamp));
    }

    @PostMapping("/incoming")
    public ResponseEntity<?> createIncomingInstance(@RequestBody IncomingRecordRequest request, @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {
        Map<String, Object> instance = recordWorkflowService.createIncomingInstance(request.recordId(), tenantId, request.receivingUnitId(), request.senderInfo());
        return ResponseEntity.ok(Map.of("success", true, "message", "Incoming record registered", "instance", instance));
    }

    @PostMapping("/outgoing")
    public ResponseEntity<?> createOutgoingInstance(@RequestBody OutgoingRecordRequest request, @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {
        Map<String, Object> instance = recordWorkflowService.createOutgoingInstance(request.recordId(), tenantId, request.sendingUnitId(), request.receivers());
        return ResponseEntity.ok(Map.of("success", true, "message", "Outgoing record dispatched", "instance", instance));
    }

    @PostMapping("/archive")
    public ResponseEntity<?> archiveRecord(@RequestBody ArchiveRecordRequest request, @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {
        recordWorkflowService.archiveToRecordBox(tenantId, request.boxId(), request.recordId());
        return ResponseEntity.ok(Map.of("success", true, "message", "Record archived to Record Box '" + request.boxId() + "'"));
    }

    @PostMapping("/escalate")
    public ResponseEntity<?> escalateRecord(@RequestBody EscalateRecordRequest request) {
        Map<String, Object> escalation = escalationService.escalateRecord(request.recordId(), request.currentPositionId(), request.supervisorPositionId(), request.reason());
        return ResponseEntity.ok(Map.of("success", true, "message", "Record review escalated to supervisor position", "escalation", escalation));
    }

    @GetMapping("/analytics")
    public ResponseEntity<?> getRecordAnalytics(@RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {
        Map<String, Object> analytics = reportService.generateRecordAnalytics(tenantId);
        return ResponseEntity.ok(analytics);
    }

    @GetMapping("/common-remarks")
    public ResponseEntity<?> getCommonRemarks(@RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {
        List<String> remarks = remarkService.getCommonRemarks(tenantId);
        return ResponseEntity.ok(Map.of("tenantId", tenantId, "commonRemarks", remarks));
    }

    @GetMapping("/{recordId}/history")
    public ResponseEntity<?> getRecordHistory(@PathVariable String recordId) {
        return ResponseEntity.ok(Map.of(
                "recordId", recordId,
                "tags", tagService.getRecordTags(recordId),
                "forwardHistory", routingService.getForwardHistory(recordId),
                "comments", routingService.getComments(recordId)
        ));
    }
}
