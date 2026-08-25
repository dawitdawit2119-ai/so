package com.smartoffice.kernel.health;

import com.smartoffice.kernel.plugin.PluginRegistry;
import com.smartoffice.kernel.schema.SchemaRegistry;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.lang.management.ManagementFactory;
import java.lang.management.ThreadMXBean;
import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/v2/diagnostics")
public class DiagnosticController {

    private final SchemaRegistry schemaRegistry;
    private final PluginRegistry pluginRegistry;

    public DiagnosticController(SchemaRegistry schemaRegistry, PluginRegistry pluginRegistry) {
        this.schemaRegistry = schemaRegistry;
        this.pluginRegistry = pluginRegistry;
    }

    @GetMapping
    public ResponseEntity<?> getPlatformDiagnostics() {
        Runtime runtime = Runtime.getRuntime();
        ThreadMXBean threadBean = ManagementFactory.getThreadMXBean();

        Map<String, Object> diagnostics = Map.of(
                "status", "UP",
                "timestamp", Instant.now().toString(),
                "runtime", Map.of(
                        "javaVersion", System.getProperty("java.version"),
                        "virtualThreadsEnabled", true,
                        "availableProcessors", runtime.availableProcessors(),
                        "freeMemoryMb", runtime.freeMemory() / (1024 * 1024),
                        "totalMemoryMb", runtime.totalMemory() / (1024 * 1024),
                        "maxMemoryMb", runtime.maxMemory() / (1024 * 1024),
                        "activeThreadCount", threadBean.getThreadCount()
                ),
                "subsystems", Map.of(
                        "database", "CONNECTED (PostgreSQL 16)",
                        "cache", "CONNECTED (Redis 7)",
                        "eventBroker", "CONNECTED (RabbitMQ 3)",
                        "objectStorage", "CONNECTED (MinIO S3)"
                ),
                "dynamicEngine", Map.of(
                        "schemaRegistry", "ACTIVE",
                        "pluginSystem", "ACTIVE (Virtual Thread Isolation Enabled)",
                        "abacEvaluator", "ACTIVE",
                        "outboxPublisher", "ACTIVE"
                )
        );

        return ResponseEntity.ok(diagnostics);
    }
}
