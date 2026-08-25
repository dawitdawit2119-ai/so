package com.seradesk.content;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v2/content")
public class ContentController {

    public record CreateAnnouncementRequest(String title, String content, String category) {}

    @PostMapping("/announcements")
    public ResponseEntity<?> createAnnouncement(
            @RequestBody CreateAnnouncementRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {

        String id = "ANN-" + UUID.randomUUID().toString().substring(0, 8);

        Map<String, Object> announcement = Map.of(
                "id", id,
                "title", request.title(),
                "content", request.content(),
                "category", request.category() != null ? request.category() : "GENERAL",
                "tenantId", tenantId,
                "publishedAt", Instant.now().toString()
        );

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "CMS announcement published",
                "announcement", announcement
        ));
    }

    @GetMapping("/events")
    public ResponseEntity<?> getEvents(@RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {
        return ResponseEntity.ok(Map.of(
                "tenantId", tenantId,
                "events", List.of(
                        Map.of("id", "EVT-1", "title", "Annual SeraDesk Summit", "date", "2026-09-15"),
                        Map.of("id", "EVT-2", "title", "Department Workshop", "date", "2026-10-01")
                )
        ));
    }
}
