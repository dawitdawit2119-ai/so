package com.smartoffice.notification.adapter.amqp;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartoffice.notification.application.NotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Message;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;

/**
 * The Notification context's inbound adapter: consumes the platform event
 * stream (fed by every context's transactional outbox) and turns relevant
 * events into stored + pushed notifications. This is how contexts stay loosely
 * coupled — Record never calls Notification; it just publishes facts.
 */
@Component
public class PlatformEventsListener {

    static final String QUEUE = "notification.platform-events";

    private static final Logger log = LoggerFactory.getLogger(PlatformEventsListener.class);

    /** Payload fields that identify who a notification is for, in priority order. */
    private static final String[] RECIPIENT_FIELDS = {
            "recipientPositionId", "toPositionId", "firstApproverPositionId"
    };

    private final NotificationService notificationService;
    private final ObjectMapper objectMapper;

    public PlatformEventsListener(NotificationService notificationService, ObjectMapper objectMapper) {
        this.notificationService = notificationService;
        this.objectMapper = objectMapper;
    }

    @RabbitListener(queues = QUEUE)
    public void onPlatformEvent(Message message) {
        String eventName = header(message, "x-event-name");
        String tenantId = header(message, "x-tenant-id");
        if (eventName == null || tenantId == null) {
            log.warn("Dropping platform event without x-event-name/x-tenant-id headers");
            return;
        }
        String payload = new String(message.getBody(), StandardCharsets.UTF_8);
        String recipientPositionId = extractRecipient(payload);
        notificationService.record(tenantId, recipientPositionId, eventName, payload);
    }

    private String extractRecipient(String payload) {
        try {
            JsonNode node = objectMapper.readTree(payload);
            for (String field : RECIPIENT_FIELDS) {
                JsonNode value = node.get(field);
                if (value != null && value.isTextual() && !value.asText().isBlank()) {
                    return value.asText();
                }
            }
        } catch (Exception e) {
            log.warn("Unparseable event payload; storing as tenant-wide notification", e);
        }
        return null;
    }

    private static String header(Message message, String name) {
        Object value = message.getMessageProperties().getHeader(name);
        return value == null ? null : String.valueOf(value);
    }

    @Configuration
    static class Wiring {

        @Bean
        Queue notificationPlatformEventsQueue() {
            return new Queue(QUEUE, true);
        }

        @Bean
        Binding notificationRecordEventsBinding(Queue notificationPlatformEventsQueue,
                                                TopicExchange smartOfficeEventsExchange) {
            return BindingBuilder.bind(notificationPlatformEventsQueue)
                    .to(smartOfficeEventsExchange).with("record.#");
        }

        @Bean
        Binding notificationIamEventsBinding(Queue notificationPlatformEventsQueue,
                                             TopicExchange smartOfficeEventsExchange) {
            return BindingBuilder.bind(notificationPlatformEventsQueue)
                    .to(smartOfficeEventsExchange).with("iam.#");
        }
    }
}
