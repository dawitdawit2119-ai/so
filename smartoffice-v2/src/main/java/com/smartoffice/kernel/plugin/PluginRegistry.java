package com.smartoffice.kernel.plugin;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.*;

@Component
public class PluginRegistry {
    private static final Logger log = LoggerFactory.getLogger(PluginRegistry.class);
    private final Map<String, Map<String, PluginHookHandler>> hooks = new ConcurrentHashMap<>();
    private final ExecutorService pluginExecutor = Executors.newCachedThreadPool();

    public interface PluginHookHandler {
        void execute(PluginContext context) throws Exception;
    }

    public record PluginContext(Object payload, String tenantId, String timestamp) {}

    public void registerHook(String hookName, String pluginId, PluginHookHandler handler) {
        hooks.computeIfAbsent(hookName, k -> new ConcurrentHashMap<>()).put(pluginId, handler);
    }

    public void executeHooks(String hookName, Object payload, String tenantId) {
        Map<String, PluginHookHandler> pluginHandlers = hooks.get(hookName);
        if (pluginHandlers == null || pluginHandlers.isEmpty()) {
            return;
        }

        PluginContext context = new PluginContext(payload, tenantId, Instant.now().toString());

        for (Map.Entry<String, PluginHookHandler> entry : pluginHandlers.entrySet()) {
            String pluginId = entry.getKey();
            PluginHookHandler handler = entry.getValue();

            Future<?> future = pluginExecutor.submit(() -> {
                try {
                    handler.execute(context);
                } catch (Exception e) {
                    throw new CompletionException(e);
                }
            });

            try {
                future.get(3000, TimeUnit.MILLISECONDS);
            } catch (Exception e) {
                log.error("[PluginRegistry] Trapped exception in plugin '{}' on hook '{}': {}", 
                          pluginId, hookName, e.getMessage());
            }
        }
    }
}
