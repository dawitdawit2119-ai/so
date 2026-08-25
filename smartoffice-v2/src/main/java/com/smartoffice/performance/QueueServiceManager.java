package com.smartoffice.performance;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class QueueServiceManager {

    private final Map<String, Map<String, Object>> queueTickets = new ConcurrentHashMap<>();

    public Map<String, Object> issueQueueTicket(String serviceId, String tenantId, String customerName) {
        String ticketNo = "Q-" + (queueTickets.size() + 1);
        String ticketId = "QUE-" + UUID.randomUUID().toString().substring(0, 8);

        Map<String, Object> ticket = Map.of(
                "ticketId", ticketId,
                "ticketNo", ticketNo,
                "serviceId", serviceId,
                "tenantId", tenantId,
                "customerName", customerName != null ? customerName : "Walk-in Customer",
                "status", "WAITING",
                "issuedAt", Instant.now().toString()
        );
        queueTickets.put(ticketId, ticket);
        return ticket;
    }
}
