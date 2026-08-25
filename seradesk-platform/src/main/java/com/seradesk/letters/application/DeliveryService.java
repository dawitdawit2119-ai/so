package com.seradesk.letters.application;

import com.seradesk.identity.ActorView;
import com.seradesk.identity.OrgDirectoryApi;
import com.seradesk.identity.PositionView;
import com.seradesk.core.context.RequestContext;
import com.seradesk.core.context.RequestContextHolder;
import com.seradesk.core.error.ForbiddenException;
import com.seradesk.core.error.InvalidRequestException;
import com.seradesk.core.error.NotFoundException;
import com.seradesk.core.outbox.TransactionalOutboxPublisher;
import com.seradesk.letters.application.port.LetterDeliveryRepositoryPort;
import com.seradesk.letters.domain.LetterDelivery;
import com.seradesk.letters.domain.OfficialLetter;
import com.seradesk.letters.domain.event.LetterEvents;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

/**
 * The receiving side of correspondence: inbox, seen-marking, accept/reject,
 * and reassignment down the reporting line (creating a child delivery).
 */
@Service
public class DeliveryService {

    private final LetterDeliveryRepositoryPort deliveries;
    private final OrgDirectoryApi people;
    private final LetterService letterService;
    private final TransactionalOutboxPublisher outbox;

    public DeliveryService(LetterDeliveryRepositoryPort deliveries, OrgDirectoryApi people,
                           LetterService letterService, TransactionalOutboxPublisher outbox) {
        this.deliveries = deliveries;
        this.people = people;
        this.letterService = letterService;
        this.outbox = outbox;
    }

    /** Called by dispatch: fan the letter out to its recipients. */
    @Transactional
    public List<LetterDelivery> deliverDispatched(OfficialLetter letter, String dispatcherActorId,
                                                  List<String> recipientPositionIds,
                                                  List<String> ccPositionIds) {
        String tenantId = RequestContextHolder.required().tenantId();
        List<LetterDelivery> created = new ArrayList<>();
        for (String positionId : nonNull(recipientPositionIds)) {
            created.add(deliver(tenantId, letter, positionId, dispatcherActorId, null,
                    LetterDelivery.CHANNEL_ACTION));
        }
        for (String positionId : nonNull(ccPositionIds)) {
            created.add(deliver(tenantId, letter, positionId, dispatcherActorId, null,
                    LetterDelivery.CHANNEL_CC));
        }
        return created;
    }

    @Transactional(readOnly = true)
    public List<LetterDelivery> myInbox(String channel) {
        RequestContext context = RequestContextHolder.required();
        ActorView actor = letterService.requireActor(context);
        return deliveries.findByRecipientPosition(context.tenantId(), actor.positionId(), channel);
    }

    @Transactional
    public LetterDelivery markSeen(String deliveryId) {
        LetterDelivery delivery = loadForRecipient(deliveryId);
        delivery.markSeen();
        return deliveries.save(delivery);
    }

    @Transactional
    public LetterDelivery respond(String deliveryId, String decision, String remark) {
        LetterDelivery delivery = loadForRecipient(deliveryId);
        switch (decision) {
            case LetterDelivery.STATUS_ACCEPTED -> delivery.accept(remark);
            case LetterDelivery.STATUS_REJECTED -> delivery.reject(remark);
            default -> throw new InvalidRequestException("unknown_delivery_decision",
                    "Unknown decision '" + decision + "' — expected ACCEPTED or REJECTED");
        }
        LetterDelivery saved = deliveries.save(delivery);
        outbox.stage(LetterEvents.DeliveryResponded.NAME, "LetterDelivery", deliveryId,
                new LetterEvents.DeliveryResponded(deliveryId, delivery.letterId(),
                        delivery.status(), remark));
        return saved;
    }

    /**
     * Reassign the letter to a direct report of the current recipient position
     * — correspondence only flows down the reporting line, never sideways.
     */
    @Transactional
    public LetterDelivery reassign(String deliveryId, String toPositionId, String remark) {
        RequestContext context = RequestContextHolder.required();
        LetterDelivery parent = loadForRecipient(deliveryId);

        PositionView target = people.findPosition(toPositionId)
                .orElseThrow(() -> NotFoundException.of("position", toPositionId));
        if (!parent.recipientPositionId().equals(target.reportsToPositionId())) {
            throw new InvalidRequestException("can_only_reassign_to_direct_report",
                    "A letter can only be reassigned to a position reporting directly to yours");
        }

        OfficialLetter letter = letterService.get(parent.letterId());
        parent.markSeen();
        deliveries.save(parent);
        LetterDelivery child = deliveries.save(LetterDelivery.deliver(
                context.tenantId(), letter.id(), toPositionId,
                context.employeePositionId(), parent.id(), LetterDelivery.CHANNEL_ACTION));

        outbox.stage(LetterEvents.DeliveryReassigned.NAME, "LetterDelivery", child.id(),
                new LetterEvents.DeliveryReassigned(parent.id(), child.id(), letter.id(), toPositionId));
        return child;
    }

    @Transactional(readOnly = true)
    public List<LetterDelivery> byLetter(String letterId) {
        letterService.get(letterId);
        return deliveries.findByLetter(RequestContextHolder.required().tenantId(), letterId);
    }

    private LetterDelivery deliver(String tenantId, OfficialLetter letter, String positionId,
                                   String assignerActorId, String parentDeliveryId, String channel) {
        people.findPosition(positionId)
                .orElseThrow(() -> NotFoundException.of("position", positionId));
        LetterDelivery delivery = deliveries.save(LetterDelivery.deliver(
                tenantId, letter.id(), positionId, assignerActorId, parentDeliveryId, channel));
        outbox.stage(LetterEvents.LetterDelivered.NAME, "LetterDelivery", delivery.id(),
                new LetterEvents.LetterDelivered(delivery.id(), letter.id(), positionId, channel));
        return delivery;
    }

    /** Load a delivery and verify the acting position is its recipient. */
    private LetterDelivery loadForRecipient(String deliveryId) {
        RequestContext context = RequestContextHolder.required();
        ActorView actor = letterService.requireActor(context);
        LetterDelivery delivery = deliveries.findById(context.tenantId(), deliveryId)
                .orElseThrow(() -> NotFoundException.of("delivery", deliveryId));
        if (!actor.positionId().equals(delivery.recipientPositionId())) {
            throw new ForbiddenException("actor_not_delivery_recipient",
                    "You do not hold the position this delivery was addressed to");
        }
        return delivery;
    }

    private static List<String> nonNull(List<String> list) {
        return list == null ? List.of() : list;
    }
}
