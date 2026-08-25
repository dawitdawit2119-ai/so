package com.smartoffice.chronicle;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class ChronicleChatService {

    private final Map<String, List<Map<String, Object>>> meetingChats = new ConcurrentHashMap<>();

    public Map<String, Object> postChatMessage(String meetingId, String senderUserId, String message) {
        String msgId = "CHAT-" + UUID.randomUUID().toString().substring(0, 8);
        Map<String, Object> chatMsg = Map.of(
                "msgId", msgId,
                "meetingId", meetingId,
                "senderUserId", senderUserId,
                "message", message,
                "postedAt", Instant.now().toString()
        );

        meetingChats.computeIfAbsent(meetingId, k -> new ArrayList<>()).add(chatMsg);
        return chatMsg;
    }

    public List<Map<String, Object>> getMeetingChatThread(String meetingId) {
        return meetingChats.getOrDefault(meetingId, List.of());
    }
}
