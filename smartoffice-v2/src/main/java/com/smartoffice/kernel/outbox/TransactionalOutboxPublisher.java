package com.smartoffice.kernel.outbox;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartoffice.kernel.context.RequestContext;
import com.smartoffice.kernel.context.RequestContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Transactional Outbox: stages a domain event in {@code outbox.events} inside
 * the caller's database transaction, so the event is committed or rolled back
 * atomically with the state change. {@link OutboxRelay} publishes committed
 * events to RabbitMQ asynchronously.
 *
 * Propagation is MANDATORY on purpose: staging an event outside a transaction
 * would break the atomicity guarantee, so it fails fast instead.
 */
@Component
public class TransactionalOutboxPublisher {

    private final OutboxEventRepository repository;
    private final ObjectMapper objectMapper;

    public TransactionalOutboxPublisher(OutboxEventRepository repository, ObjectMapper objectMapper) {
        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public OutboxEvent stage(String eventName, String aggregateType, String aggregateId, Object payload) {
        RequestContext context = RequestContextHolder.required();
        String json;
        try {
            json = objectMapper.writeValueAsString(payload);
        } catch (JsonProcessingException e) {
            throw new IllegalArgumentException(
                    "Payload for event '" + eventName + "' is not serializable to JSON", e);
        }
        OutboxEvent event = new OutboxEvent(
                eventName, aggregateType, aggregateId,
                context.tenantId(), json, context.correlationId(), context.userId());
        return repository.save(event);
    }
}
