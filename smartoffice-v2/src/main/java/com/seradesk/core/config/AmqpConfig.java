package com.seradesk.core.config;

import org.springframework.amqp.core.TopicExchange;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Declares the platform event exchange. Bounded contexts bind their own queues
 * to it with routing-key patterns (e.g. {@code record.*}, {@code people.delegation.*}).
 */
@Configuration
public class AmqpConfig {

    @Bean
    public TopicExchange seraDeskEventsExchange() {
        return new TopicExchange("seradesk.events", true, false);
    }
}
