package com.smartoffice.ticketing;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v2/tickets")
public class TicketController {

    public record CreateTicketRequest(String subject, String description, String category, String priority) {}
    public record AssignAgentRequest(String ticketId, String agentId) {}

    @PostMapping
    public ResponseEntity<?> createTicket(
            @RequestBody CreateTicketRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId,
            @RequestHeader(value = "x-user-id", defaultValue = "user-123") String userId) {

        String ticketId = "TICK-" + UUID.randomUUID().toString().substring(0, 8);

        Map<String, Object> ticket = Map.of(
                "ticketId", ticketId,
                "subject", request.subject(),
                "description", request.description(),
                "category", request.category() != null ? request.category() : "GENERAL",
                "priority", request.priority() != null ? request.priority() : "MEDIUM",
                "status", "OPEN",
                "slaDeadline", Instant.now().plusSeconds(86400).toString(), // 24-hour SLA
                "tenantId", tenantId,
                "submitterId", userId,
                "createdAt", Instant.now().toString()
        );

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Helpdesk ticket created with 24h SLA deadline tracking",
                "ticket", ticket
        ));
    }

    @PostMapping("/assign")
    public ResponseEntity<?> assignAgent(@RequestBody AssignAgentRequest request) {
        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Ticket '" + request.ticketId() + "' assigned to agent '" + request.agentId() + "'",
                "status", "IN_PROGRESS"
        ));
    }
}
