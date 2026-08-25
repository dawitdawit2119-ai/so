package com.smartoffice.kernel.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Service
public class TenantConfigService {

    private final RedisTemplate<String, Object> redisTemplate;
    private final Map<String, Map<String, Object>> fallbackStore = new ConcurrentHashMap<>();

    public TenantConfigService(@Autowired(required = false) RedisTemplate<String, Object> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    private String getRedisKey(String tenantId) {
        return "tenant:config:" + tenantId;
    }

    public void setConfig(String tenantId, String key, Object value) {
        fallbackStore.computeIfAbsent(tenantId, k -> new ConcurrentHashMap<>()).put(key, value);
        if (redisTemplate != null) {
            try {
                redisTemplate.opsForHash().put(getRedisKey(tenantId), key, value.toString());
                redisTemplate.expire(getRedisKey(tenantId), 24, TimeUnit.HOURS);
            } catch (Exception ignored) {}
        }
    }

    public boolean getBoolean(String tenantId, String key, boolean defaultValue) {
        if (redisTemplate != null) {
            try {
                Object val = redisTemplate.opsForHash().get(getRedisKey(tenantId), key);
                if (val != null) {
                    return Boolean.parseBoolean(val.toString());
                }
            } catch (Exception ignored) {}
        }

        Map<String, Object> tenantMap = fallbackStore.get(tenantId);
        if (tenantMap != null && tenantMap.containsKey(key)) {
            return Boolean.parseBoolean(tenantMap.get(key).toString());
        }

        return defaultValue;
    }

    public int getInt(String tenantId, String key, int defaultValue) {
        if (redisTemplate != null) {
            try {
                Object val = redisTemplate.opsForHash().get(getRedisKey(tenantId), key);
                if (val != null) {
                    return Integer.parseInt(val.toString());
                }
            } catch (Exception ignored) {}
        }

        Map<String, Object> tenantMap = fallbackStore.get(tenantId);
        if (tenantMap != null && tenantMap.containsKey(key)) {
            return Integer.parseInt(tenantMap.get(key).toString());
        }

        return defaultValue;
    }

    public String getString(String tenantId, String key, String defaultValue) {
        if (redisTemplate != null) {
            try {
                Object val = redisTemplate.opsForHash().get(getRedisKey(tenantId), key);
                if (val != null) {
                    return val.toString();
                }
            } catch (Exception ignored) {}
        }

        Map<String, Object> tenantMap = fallbackStore.get(tenantId);
        if (tenantMap != null && tenantMap.containsKey(key)) {
            return tenantMap.get(key).toString();
        }

        return defaultValue;
    }
}
