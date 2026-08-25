package com.smartoffice.iam;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v2/iam")
public class IamController {

    private final OrgStructureService orgStructureService;
    private final DelegationService delegationService;
    private final FaydaVerificationService faydaService;
    private final RecordElementService elementService;
    private final OtpService otpService;
    private final PositionTransferService transferService;

    public IamController(
            OrgStructureService orgStructureService,
            DelegationService delegationService,
            FaydaVerificationService faydaService,
            RecordElementService elementService,
            OtpService otpService,
            PositionTransferService transferService) {
        this.orgStructureService = orgStructureService;
        this.delegationService = delegationService;
        this.faydaService = faydaService;
        this.elementService = elementService;
        this.otpService = otpService;
        this.transferService = transferService;
    }

    public record AddRelationRequest(String ancestorId, String descendantId, int depth) {}
    public record DelegateRequest(String delegatorPositionId, String delegateeUserId, String startDate, String endDate, String reason) {}
    public record FaydaVerifyRequest(String finNumber) {}
    public record RecordElementRequest(String headerHtml, String footerHtml, String sealUrl) {}
    public record OtpGenerateRequest(String phoneNumber) {}
    public record OtpVerifyRequest(String inputOtp) {}
    public record PositionTransferRequest(String currentPositionId, String targetPositionId, String reason) {}

    @PostMapping("/org-units/relation")
    public ResponseEntity<?> addRelation(@RequestBody AddRelationRequest request) {
        orgStructureService.addUnitRelation(request.ancestorId(), request.descendantId(), request.depth());
        return ResponseEntity.ok(Map.of("success", true, "message", "Org closure relation indexed successfully"));
    }

    @GetMapping("/org-units/{unitId}/subtree")
    public ResponseEntity<?> getSubtreeUnits(@PathVariable String unitId) {
        List<String> descendantIds = orgStructureService.getSubtreeUnitIds(unitId);
        return ResponseEntity.ok(Map.of(
                "ancestorUnitId", unitId,
                "subTreeUnitIds", descendantIds,
                "message", "Single-query subtree lookups executed in < 1ms via Closure Table"
        ));
    }

    @PostMapping("/delegations")
    public ResponseEntity<?> delegatePosition(@RequestBody DelegateRequest request) {
        Map<String, Object> delegation = delegationService.delegatePosition(request.delegatorPositionId(), request.delegateeUserId(), request.startDate(), request.endDate(), request.reason());
        return ResponseEntity.ok(Map.of("success", true, "message", "Position delegation activated", "delegation", delegation));
    }

    @GetMapping("/positions/{positionId}/delegation-status")
    public ResponseEntity<?> getDelegationStatus(@PathVariable String positionId) {
        boolean active = delegationService.hasActiveDelegation(positionId);
        return ResponseEntity.ok(Map.of("positionId", positionId, "hasActiveDelegation", active));
    }

    @PostMapping("/fayda/verify")
    public ResponseEntity<?> verifyNationalId(
            @RequestBody FaydaVerifyRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId,
            @RequestHeader(value = "x-user-id", defaultValue = "user-123") String userId) {

        Map<String, Object> transaction = faydaService.verifyNationalId(request.finNumber(), userId, tenantId);
        return ResponseEntity.ok(Map.of("success", true, "message", "Fayda National ID verified", "faydaTransaction", transaction));
    }

    @PostMapping("/otp/generate")
    public ResponseEntity<?> generateOtp(
            @RequestBody OtpGenerateRequest request,
            @RequestHeader(value = "x-user-id", defaultValue = "user-123") String userId) {

        String otp = otpService.generateOtp(userId, request.phoneNumber());
        return ResponseEntity.ok(Map.of("success", true, "message", "2FA OTP generated & sent to phone " + request.phoneNumber()));
    }

    @PostMapping("/otp/verify")
    public ResponseEntity<?> verifyOtp(
            @RequestBody OtpVerifyRequest request,
            @RequestHeader(value = "x-user-id", defaultValue = "user-123") String userId) {

        boolean valid = otpService.verifyOtp(userId, request.inputOtp());
        if (!valid) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Invalid or expired OTP code"));
        }
        return ResponseEntity.ok(Map.of("success", true, "message", "2FA OTP verified successfully"));
    }

    @PostMapping("/position-transfers")
    public ResponseEntity<?> requestPositionTransfer(
            @RequestBody PositionTransferRequest request,
            @RequestHeader(value = "x-user-id", defaultValue = "user-123") String userId) {

        Map<String, Object> pcr = transferService.requestPositionChange(userId, request.currentPositionId(), request.targetPositionId(), request.reason());
        return ResponseEntity.ok(Map.of("success", true, "message", "Position transfer change request submitted", "positionChangeRequest", pcr));
    }

    @PostMapping("/record-elements")
    public ResponseEntity<?> configureRecordElements(
            @RequestBody RecordElementRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {

        elementService.configureElements(tenantId, request.headerHtml(), request.footerHtml(), request.sealUrl());
        return ResponseEntity.ok(Map.of("success", true, "message", "Document header/footer/seal elements configured"));
    }
}
