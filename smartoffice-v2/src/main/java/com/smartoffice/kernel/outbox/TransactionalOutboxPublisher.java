package com.smartoffice.kernel.outbox;

import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class TransactionalOutboxPublisher {

    private final Map<String, DomainEvent> outboxStore = new ConcurrentHashMap<>();

    public record DomainEvent(
            String id,
            String eventName,
            String aggregateId,
            String tenantId,
            Object payload,
            String occurredOn,
            String status
    ) {}

    public DomainEvent stageEvent(String eventName, String aggregateId, String tenantId, Object payload) {
        String eventId = UUID.randomUUID().toString();
        DomainEvent event = new DomainEvent(
                eventId,
                eventName,
                aggregateId,
                tenantId,
                payload,
                Instant.now().toString(),
                "PENDING"
        );

        // Store event atomically in outbox table
        outboxStore.put(eventId, event);
        return event;
    }
}
