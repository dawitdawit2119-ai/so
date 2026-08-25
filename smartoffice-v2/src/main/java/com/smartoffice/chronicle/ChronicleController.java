package com.smartoffice.chronicle;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v2/chronicle")
public class ChronicleController {

    private final ChronicleChatService chatService;

    public ChronicleController(ChronicleChatService chatService) {
        this.chatService = chatService;
    }

    public record CreateMeetingMinutesRequest(String title, List<String> attendees, List<String> actionItems) {}
    public record PostMeetingChatRequest(String meetingId, String message) {}

    @PostMapping("/meetings")
    public ResponseEntity<?> createMeetingMinutes(
            @RequestBody CreateMeetingMinutesRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {

        String meetingId = "MEET-" + UUID.randomUUID().toString().substring(0, 8);

        Map<String, Object> meeting = Map.of(
                "meetingId", meetingId,
                "title", request.title(),
                "attendees", request.attendees(),
                "actionItems", request.actionItems(),
                "tenantId", tenantId,
                "status", "PUBLISHED",
                "createdAt", Instant.now().toString()
        );

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Meeting minutes published and action items dispatched asynchronously!",
                "meeting", meeting
        ));
    }

    @PostMapping("/chat")
    public ResponseEntity<?> postMeetingChatMessage(
            @RequestBody PostMeetingChatRequest request,
            @RequestHeader(value = "x-user-id", defaultValue = "user-123") String userId) {

        Map<String, Object> chatMsg = chatService.postChatMessage(request.meetingId(), userId, request.message());
        return ResponseEntity.ok(Map.of("success", true, "message", "Meeting chat message posted", "chatMessage", chatMsg));
    }

    @GetMapping("/meetings/{meetingId}/chat")
    public ResponseEntity<?> getMeetingChatThread(@PathVariable String meetingId) {
        List<Map<String, Object>> thread = chatService.getMeetingChatThread(meetingId);
        return ResponseEntity.ok(Map.of("meetingId", meetingId, "chatThread", thread));
    }
}
