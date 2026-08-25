package com.smartoffice.record;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RecordTagService {

    private final Map<String, Set<String>> recordTags = new ConcurrentHashMap<>();

    public void tagRecord(String recordId, List<String> tags) {
        recordTags.computeIfAbsent(recordId, k -> ConcurrentHashMap.newKeySet()).addAll(tags);
    }

    public List<String> getRecordTags(String recordId) {
        return new ArrayList<>(recordTags.getOrDefault(recordId, Set.of()));
    }
}
