package com.seradesk.letters.domain.event;

/**
 * Domain events the Record context publishes through the transactional outbox.
 * Event names are the RabbitMQ routing keys — part of the public contract,
 * additive changes only.
 */
public final class LetterEvents {

    private LetterEvents() {
    }

    public record LetterSubmitted(String letterId, String authorActorId, String firstApproverPositionId) {
        public static final String NAME = "letters.submitted";
    }

    public record LetterMoved(String letterId, String flowId, String fromPositionId, String toPositionId) {
        public static final String NAME = "letters.moved";
    }

    public record LetterApproved(String letterId, String approvedByActorId) {
        public static final String NAME = "letters.approved";
    }

    public record LetterReturned(String letterId, String byActorId, String remark) {
        public static final String NAME = "letters.returned";
    }

    public record LetterRejected(String letterId, String byActorId, String remark) {
        public static final String NAME = "letters.rejected";
    }

    public record LetterDispatched(String letterId, String referenceNumber) {
        public static final String NAME = "letters.dispatched";
    }

    public record LetterDelivered(String deliveryId, String letterId, String recipientPositionId,
                                  String channel) {
        public static final String NAME = "letters.delivered";
    }

    public record DeliveryResponded(String deliveryId, String letterId, String status, String remark) {
        public static final String NAME = "letters.delivery.responded";
    }

    public record DeliveryReassigned(String parentDeliveryId, String childDeliveryId, String letterId,
                                     String toPositionId) {
        public static final String NAME = "letters.delivery.reassigned";
    }

    public record LetterEscalated(String letterId, String flowId, String fromPositionId,
                                  String toPositionId, long waitedBusinessHours) {
        public static final String NAME = "letters.escalated";
    }

    public record LetterCommented(String letterId, String commentId, String authorPositionId) {
        public static final String NAME = "letters.commented";
    }
}
