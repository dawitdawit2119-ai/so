package com.smartoffice.record;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RecordNumberingService {

    private final RedisTemplate<String, Object> redisTemplate;
    private final Map<String, Long> localSequenceStore = new ConcurrentHashMap<>();

    public RecordNumberingService(RedisTemplate<String, Object> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public String generateRecordNumber(String tenantId, String prefix, String suffix) {
        int currentYear = LocalDate.now().getYear();
        String redisKey = "seq:record:" + tenantId + ":" + currentYear;
        
        long seqNumber = 1;
        try {
            Long nextVal = redisTemplate.opsForValue().increment(redisKey);
            if (nextVal != null) {
                seqNumber = nextVal;
            }
        } catch (Exception ignored) {
            // Local fallback increment
            seqNumber = localSequenceStore.merge(redisKey, 1L, Long::sum);
        }

        String formattedSeq = String.format("%05d", seqNumber);
        String prefixPart = (prefix != null && !prefix.isBlank()) ? prefix + "/" : "REC/";
        String suffixPart = (suffix != null && !suffix.isBlank()) ? "/" + suffix : "";

        return prefixPart + currentYear + "/" + formattedSeq + suffixPart;
    }
}
