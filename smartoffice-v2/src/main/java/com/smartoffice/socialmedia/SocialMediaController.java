package com.smartoffice.socialmedia;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v2/social-media")
public class SocialMediaController {

    private final SocialMediaService socialMediaService;

    public SocialMediaController(SocialMediaService socialMediaService) {
        this.socialMediaService = socialMediaService;
    }

    public record PublishPostRequest(String platform, String content, String scheduledTime) {}

    @PostMapping("/posts")
    public ResponseEntity<?> publishPost(
            @RequestBody PublishPostRequest request,
            @RequestHeader(value = "x-tenant-id", defaultValue = "tenant-default") String tenantId) {

        Map<String, Object> post = socialMediaService.publishPost(tenantId, request.platform(), request.content(), request.scheduledTime());
        return ResponseEntity.ok(Map.of("success", true, "message", "Social media post broadcasted to " + request.platform(), "post", post));
    }
}
