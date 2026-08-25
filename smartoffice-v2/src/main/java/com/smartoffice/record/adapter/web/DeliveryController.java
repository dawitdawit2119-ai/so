package com.smartoffice.record.adapter.web;

import com.smartoffice.record.application.DeliveryService;
import com.smartoffice.record.domain.LetterDelivery;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v2/deliveries")
public class DeliveryController {

    private final DeliveryService deliveryService;

    public DeliveryController(DeliveryService deliveryService) {
        this.deliveryService = deliveryService;
    }

    public record RespondRequest(@NotBlank String decision, String remark) {
    }

    public record ReassignRequest(@NotBlank String toPositionId, String remark) {
    }

    public record DeliveryResponse(String id, String letterId, String recipientPositionId,
                                   String parentDeliveryId, String channel, String status, String remark,
                                   String createdAt, String createdAtEthiopian, String respondedAt) {
        static DeliveryResponse from(LetterDelivery delivery) {
            return new DeliveryResponse(delivery.id(), delivery.letterId(), delivery.recipientPositionId(),
                    delivery.parentDeliveryId(), delivery.channel(), delivery.status(), delivery.remark(),
                    delivery.createdAt().toString(), delivery.createdAtEthiopian(),
                    delivery.respondedAt() == null ? null : delivery.respondedAt().toString());
        }
    }

    @GetMapping("/my-inbox")
    public List<DeliveryResponse> myInbox(@RequestParam(required = false) String channel) {
        return deliveryService.myInbox(channel).stream().map(DeliveryResponse::from).toList();
    }

    @GetMapping("/by-letter/{letterId}")
    public List<DeliveryResponse> byLetter(@PathVariable String letterId) {
        return deliveryService.byLetter(letterId).stream().map(DeliveryResponse::from).toList();
    }

    @PatchMapping("/{id}/seen")
    public DeliveryResponse markSeen(@PathVariable String id) {
        return DeliveryResponse.from(deliveryService.markSeen(id));
    }

    @PostMapping("/{id}/respond")
    public DeliveryResponse respond(@PathVariable String id, @Valid @RequestBody RespondRequest request) {
        return DeliveryResponse.from(deliveryService.respond(id, request.decision(), request.remark()));
    }

    @PostMapping("/{id}/reassign")
    @ResponseStatus(HttpStatus.CREATED)
    public DeliveryResponse reassign(@PathVariable String id, @Valid @RequestBody ReassignRequest request) {
        return DeliveryResponse.from(deliveryService.reassign(id, request.toPositionId(), request.remark()));
    }
}
