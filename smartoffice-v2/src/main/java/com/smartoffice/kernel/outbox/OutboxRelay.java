package com.smartoffice.kernel.outbox;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.core.MessageProperties;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Polls committed {@code PENDING} outbox rows and relays them to the
 * {@code smartoffice.events} topic exchange, routing key = event name, with the
 * tenant/user/correlation context restored as message headers.
 *
 * Delivery is at-least-once: a row is marked PUBLISHED only after the broker
 * accepts it; a crash between publish and mark re-publishes on restart, so
 * consumers must be idempotent (keyed by the event id header).
 */
@Component
public class OutboxRelay {

    private static final Logger log = LoggerFactory.getLogger(OutboxRelay.class);

    static final String EXCHANGE = "smartoffice.events";
    private static final int BATCH_SIZE = 50;
    private static final int MAX_ATTEMPTS = 10;

    private final OutboxEventRepository repository;
    private final RabbitTemplate rabbitTemplate;

    public OutboxRelay(OutboxEventRepository repository, RabbitTemplate rabbitTemplate) {
        this.repository = repository;
        this.rabbitTemplate = rabbitTemplate;
    }

    @Scheduled(fixedDelayString = "${smartoffice.outbox.relay-interval-ms:2000}")
    @Transactional
    public void relayPendingEvents() {
        List<OutboxEvent> batch = repository.claimPendingBatch(BATCH_SIZE);
        if (batch.isEmpty()) {
            return;
        }
        int published = 0;
        for (OutboxEvent event : batch) {
            try {
                publish(event);
                event.markPublished();
                published++;
            } catch (Exception e) {
                event.markAttemptFailed(e.getMessage(), MAX_ATTEMPTS);
                log.error("Outbox relay failed for event {} ({}), attempt {} [tenant={}, correlationId={}]",
                        event.getId(), event.getEventName(), event.getAttempts(),
                        event.getTenantId(), event.getCorrelationId(), e);
            }
        }
        repository.saveAll(batch);
        if (published > 0) {
            log.info("Outbox relay published {}/{} events", published, batch.size());
        }
    }

    private void publish(OutboxEvent event) {
        rabbitTemplate.convertAndSend(EXCHANGE, event.getEventName(), event.getPayload(), message -> {
            MessageProperties props = message.getMessageProperties();
            props.setContentType(MessageProperties.CONTENT_TYPE_JSON);
            props.setMessageId(event.getId());
            props.setHeader("x-event-id", event.getId());
            props.setHeader("x-event-name", event.getEventName());
            props.setHeader("x-aggregate-type", event.getAggregateType());
            props.setHeader("x-aggregate-id", event.getAggregateId());
            props.setHeader("x-tenant-id", event.getTenantId());
            props.setHeader("x-correlation-id", event.getCorrelationId());
            if (event.getUserId() != null) {
                props.setHeader("x-user-id", event.getUserId());
            }
            return message;
        });
    }
}
