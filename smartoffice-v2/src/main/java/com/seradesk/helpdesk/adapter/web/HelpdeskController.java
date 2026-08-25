package com.seradesk.helpdesk.adapter.web;

import com.seradesk.helpdesk.application.TicketService;
import com.seradesk.helpdesk.domain.Ticket;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/v2/helpdesk")
public class HelpdeskController {

    private final TicketService ticketService;

    public HelpdeskController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    public record CreateTicketRequest(@NotBlank String subject, @NotBlank String description,
                                      String priority) {
    }

    public record AssignRequest(@NotBlank String positionId) {
    }

    public record ResolveRequest(@NotBlank String resolution) {
    }

    public record TicketResponse(String id, String subject, String description, String priority,
                                 String status, String assigneePositionId, String slaDueAt,
                                 boolean overdue, String resolution, String createdAt) {
        static TicketResponse from(Ticket ticket) {
            return new TicketResponse(ticket.id(), ticket.subject(), ticket.description(),
                    ticket.priority(), ticket.status(), ticket.assigneePositionId(),
                    ticket.slaDueAt().toString(), ticket.isOverdue(Instant.now()),
                    ticket.resolution(), ticket.createdAt().toString());
        }
    }

    @PostMapping("/tickets")
    @ResponseStatus(HttpStatus.CREATED)
    public TicketResponse create(@Valid @RequestBody CreateTicketRequest request) {
        return TicketResponse.from(ticketService.create(
                request.subject(), request.description(), request.priority()));
    }

    @GetMapping("/tickets/my")
    public List<TicketResponse> myTickets() {
        return ticketService.myTickets().stream().map(TicketResponse::from).toList();
    }

    @GetMapping("/tickets")
    public List<TicketResponse> queue(@RequestParam(required = false) String status) {
        return ticketService.queue(status).stream().map(TicketResponse::from).toList();
    }

    @PatchMapping("/tickets/{id}/assign")
    public TicketResponse assign(@PathVariable String id, @Valid @RequestBody AssignRequest request) {
        return TicketResponse.from(ticketService.assign(id, request.positionId()));
    }

    @PatchMapping("/tickets/{id}/start")
    public TicketResponse start(@PathVariable String id) {
        return TicketResponse.from(ticketService.start(id));
    }

    @PatchMapping("/tickets/{id}/resolve")
    public TicketResponse resolve(@PathVariable String id, @Valid @RequestBody ResolveRequest request) {
        return TicketResponse.from(ticketService.resolve(id, request.resolution()));
    }

    @PatchMapping("/tickets/{id}/close")
    public TicketResponse close(@PathVariable String id) {
        return TicketResponse.from(ticketService.close(id));
    }
}
