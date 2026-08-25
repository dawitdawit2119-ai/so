package com.seradesk.notifications.adapter.web;

import com.seradesk.identity.ActorView;
import com.seradesk.identity.OrgDirectoryApi;
import com.seradesk.core.context.RequestContextHolder;
import com.seradesk.core.error.InvalidRequestException;
import com.seradesk.notifications.application.NotificationService;
import com.seradesk.notifications.domain.Notification;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v2/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final OrgDirectoryApi people;

    public NotificationController(NotificationService notificationService, OrgDirectoryApi people) {
        this.notificationService = notificationService;
        this.people = people;
    }

    public record NotificationResponse(String id, String eventName, String recipientPositionId,
                                       String payload, boolean read, String createdAt) {
        static NotificationResponse from(Notification notification) {
            return new NotificationResponse(notification.id(), notification.eventName(),
                    notification.recipientPositionId(), notification.payloadJson(),
                    notification.read(), notification.createdAt().toString());
        }
    }

    @GetMapping("/my")
    public List<NotificationResponse> myFeed(@RequestParam(required = false) String positionId) {
        return notificationService.myFeed(resolvePositionId(positionId)).stream()
                .map(NotificationResponse::from).toList();
    }

    @GetMapping("/my/unread-count")
    public Map<String, Long> myUnreadCount(@RequestParam(required = false) String positionId) {
        return Map.of("unread", notificationService.myUnreadCount(resolvePositionId(positionId)));
    }

    @PatchMapping("/{id}/read")
    public NotificationResponse markRead(@PathVariable String id) {
        return NotificationResponse.from(notificationService.markRead(id));
    }

    /** Notifications are addressed to POSITIONS; the actor header resolves to one via People. */
    private String resolvePositionId(String explicit) {
        if (explicit != null && !explicit.isBlank()) {
            return explicit;
        }
        String actorId = RequestContextHolder.required().employeePositionId();
        if (actorId == null) {
            throw new InvalidRequestException("position_required",
                    "Provide ?positionId= or the x-current-position-id header");
        }
        return people.findActor(actorId)
                .map(ActorView::positionId)
                .orElseThrow(() -> new InvalidRequestException("actor_not_found",
                        "The acting position could not be resolved"));
    }
}
