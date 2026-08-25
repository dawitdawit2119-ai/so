package com.smartoffice.record.application.port;

import com.smartoffice.record.domain.LetterDelivery;

import java.util.List;
import java.util.Optional;

public interface LetterDeliveryRepositoryPort {

    LetterDelivery save(LetterDelivery delivery);

    Optional<LetterDelivery> findById(String tenantId, String id);

    /** The inbox of a position; channel is optional (null = all channels). */
    List<LetterDelivery> findByRecipientPosition(String tenantId, String recipientPositionId, String channel);

    List<LetterDelivery> findByLetter(String tenantId, String letterId);

    /** Children of a delivery — where the letter was reassigned to. */
    List<LetterDelivery> findByParentDelivery(String tenantId, String parentDeliveryId);
}
