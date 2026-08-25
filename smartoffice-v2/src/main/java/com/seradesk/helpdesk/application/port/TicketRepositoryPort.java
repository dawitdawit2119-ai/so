package com.seradesk.helpdesk.application.port;

import com.seradesk.helpdesk.domain.Ticket;

import java.util.List;
import java.util.Optional;

public interface TicketRepositoryPort {

    Ticket save(Ticket ticket);

    Optional<Ticket> findById(String tenantId, String id);

    List<Ticket> findByRequester(String tenantId, String requesterActorId);

    List<Ticket> findByStatus(String tenantId, String status);
}
