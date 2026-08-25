package com.smartoffice.complaint;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v2/complaints")
public class ComplaintController {

    public record SubmitComplaintRequest(String customerName, String contactInfo, String unitId, String description) {}

    @PostMapping
    public ResponseEntity<?> submitComplaint(
            @RequestBody SubmitComplaintRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {

        String trackingCode = "CMP-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Map<String, Object> complaint = Map.of(
                "trackingCode", trackingCode,
                "customerName", request.customerName(),
                "contactInfo", request.contactInfo(),
                "targetUnitId", request.unitId(),
                "description", request.description(),
                "status", "REGISTERED",
                "tenantId", tenantId,
                "submittedAt", Instant.now().toString()
        );

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Customer complaint registered with unique tracking code",
                "complaint", complaint
        ));
    }
}
