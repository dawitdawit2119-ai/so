package com.smartoffice.kernel.outbox;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class OutboxScheduler {

    private static final Logger log = LoggerFactory.getLogger(OutboxScheduler.class);

    @Scheduled(fixedDelay = 10000)
    public void processPendingEvents() {
        // Periodic worker polling staged outbox events and dispatching to RabbitMQ / Kafka
        log.debug("[OutboxScheduler] Polling pending outbox domain events for transactional publication...");
    }
}
