package com.smartoffice.chatwoot;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v2/chatwoot")
public class ChatwootController {

    public record SendMessageRequest(String conversationId, String content, String messageType) {}

    @PostMapping("/messages")
    public ResponseEntity<?> sendMessage(
            @RequestBody SendMessageRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {

        String messageId = "MSG-" + UUID.randomUUID().toString().substring(0, 8);

        Map<String, Object> message = Map.of(
                "messageId", messageId,
                "conversationId", request.conversationId(),
                "content", request.content(),
                "messageType", request.messageType() != null ? request.messageType() : "OUTGOING",
                "tenantId", tenantId,
                "sentAt", Instant.now().toString()
        );

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Chatwoot support message relayed successfully",
                "chatMessage", message
        ));
    }
}
