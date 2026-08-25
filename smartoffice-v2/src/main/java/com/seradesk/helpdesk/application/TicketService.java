package com.seradesk.helpdesk.application;

import com.seradesk.core.context.RequestContext;
import com.seradesk.core.context.RequestContextHolder;
import com.seradesk.core.error.InvalidRequestException;
import com.seradesk.core.error.NotFoundException;
import com.seradesk.core.outbox.TransactionalOutboxPublisher;
import com.seradesk.helpdesk.application.port.TicketRepositoryPort;
import com.seradesk.helpdesk.domain.Ticket;
import com.seradesk.identity.AccessControlApi;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class TicketService {

    public static final String PERMISSION_HANDLE = "helpdesk.handle";
    public static final String EVENT_CREATED = "helpdesk.ticket.created";
    public static final String EVENT_RESOLVED = "helpdesk.ticket.resolved";

    private final TicketRepositoryPort tickets;
    private final AccessControlApi accessControl;
    private final TransactionalOutboxPublisher outbox;

    public TicketService(TicketRepositoryPort tickets, AccessControlApi accessControl,
                         TransactionalOutboxPublisher outbox) {
        this.tickets = tickets;
        this.accessControl = accessControl;
        this.outbox = outbox;
    }

    @Transactional
    public Ticket create(String subject, String description, String priority) {
        RequestContext context = RequestContextHolder.required();
        if (context.employeePositionId() == null) {
            throw new InvalidRequestException("current_position_header_required",
                    "The " + RequestContext.HEADER_POSITION_ID + " header is required");
        }
        Ticket ticket = tickets.save(Ticket.open(
                context.tenantId(), context.employeePositionId(), subject, description, priority));
        outbox.stage(EVENT_CREATED, "Ticket", ticket.id(), Map.of(
                "ticketId", ticket.id(), "subject", subject, "priority", ticket.priority(),
                "slaDueAt", ticket.slaDueAt().toString()));
        return ticket;
    }

    @Transactional(readOnly = true)
    public List<Ticket> myTickets() {
        RequestContext context = RequestContextHolder.required();
        return tickets.findByRequester(context.tenantId(), context.employeePositionId());
    }

    @Transactional(readOnly = true)
    public List<Ticket> queue(String status) {
        requireHandler();
        return tickets.findByStatus(RequestContextHolder.required().tenantId(),
                status == null ? Ticket.STATUS_OPEN : status);
    }

    @Transactional
    public Ticket assign(String ticketId, String positionId) {
        requireHandler();
        Ticket ticket = load(ticketId);
        ticket.assign(positionId);
        return tickets.save(ticket);
    }

    @Transactional
    public Ticket start(String ticketId) {
        requireHandler();
        Ticket ticket = load(ticketId);
        ticket.start();
        return tickets.save(ticket);
    }

    @Transactional
    public Ticket resolve(String ticketId, String resolution) {
        requireHandler();
        Ticket ticket = load(ticketId);
        ticket.resolve(resolution);
        Ticket saved = tickets.save(ticket);
        outbox.stage(EVENT_RESOLVED, "Ticket", ticketId, Map.of(
                "ticketId", ticketId, "recipientPositionId",
                actorPosition(ticket.requesterActorId())));
        return saved;
    }

    @Transactional
    public Ticket close(String ticketId) {
        RequestContext context = RequestContextHolder.required();
        Ticket ticket = load(ticketId);
        // The requester may close their own ticket; handlers may close any.
        if (!ticket.requesterActorId().equals(context.employeePositionId())) {
            requireHandler();
        }
        ticket.close();
        return tickets.save(ticket);
    }

    private String actorPosition(String actorId) {
        return actorId == null ? "" : actorId;
    }

    private Ticket load(String ticketId) {
        String tenantId = RequestContextHolder.required().tenantId();
        return tickets.findById(tenantId, ticketId)
                .orElseThrow(() -> NotFoundException.of("ticket", ticketId));
    }

    private void requireHandler() {
        RequestContext context = RequestContextHolder.required();
        accessControl.requirePermission(context.userId(), context.employeePositionId(), PERMISSION_HANDLE);
    }
}
