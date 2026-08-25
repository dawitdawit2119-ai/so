package com.smartoffice.record.domain.event;

/**
 * Domain events the Record context publishes through the transactional outbox.
 * Event names are the RabbitMQ routing keys — part of the public contract,
 * additive changes only.
 */
public final class RecordEvents {

    private RecordEvents() {
    }

    public record LetterSubmitted(String letterId, String authorActorId, String firstApproverPositionId) {
        public static final String NAME = "record.letter.submitted";
    }

    public record LetterMoved(String letterId, String flowId, String fromPositionId, String toPositionId) {
        public static final String NAME = "record.letter.moved";
    }

    public record LetterApproved(String letterId, String approvedByActorId) {
        public static final String NAME = "record.letter.approved";
    }

    public record LetterReturned(String letterId, String byActorId, String remark) {
        public static final String NAME = "record.letter.returned";
    }

    public record LetterRejected(String letterId, String byActorId, String remark) {
        public static final String NAME = "record.letter.rejected";
    }

    public record LetterDispatched(String letterId, String referenceNumber) {
        public static final String NAME = "record.letter.dispatched";
    }

    public record LetterDelivered(String deliveryId, String letterId, String recipientPositionId,
                                  String channel) {
        public static final String NAME = "record.letter.delivered";
    }

    public record DeliveryResponded(String deliveryId, String letterId, String status, String remark) {
        public static final String NAME = "record.delivery.responded";
    }

    public record DeliveryReassigned(String parentDeliveryId, String childDeliveryId, String letterId,
                                     String toPositionId) {
        public static final String NAME = "record.delivery.reassigned";
    }

    public record LetterEscalated(String letterId, String flowId, String fromPositionId,
                                  String toPositionId, long waitedBusinessHours) {
        public static final String NAME = "record.letter.escalated";
    }
}
