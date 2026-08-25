package com.smartoffice.record.domain;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.UUID;

/**
 * An immutable audit entry of what happened to a letter in its approval flow.
 * Actions are open string codes; the ones below are engine-defined.
 */
public record ApprovalAction(
        String id,
        String tenantId,
        String letterId,
        String flowId,
        String actorId,
        String positionId,
        String action,
        String remark,
        Instant createdAt,
        String createdAtEthiopian
) {

    public static final String SUBMIT = "SUBMIT";
    public static final String APPROVE = "APPROVE";
    public static final String RETURN_FOR_ADJUSTMENT = "RETURN_FOR_ADJUSTMENT";
    public static final String REJECT = "REJECT";
    public static final String DISPATCH = "DISPATCH";
    public static final String ESCALATE = "ESCALATE";

    public static ApprovalAction of(String tenantId, String letterId, String flowId, String actorId,
                                    String positionId, String action, String remark) {
        return new ApprovalAction(UUID.randomUUID().toString(), tenantId, letterId, flowId, actorId,
                positionId, action, remark, Instant.now(),
                EthiopianDate.of(LocalDate.now(ZoneId.of("Africa/Addis_Ababa"))).format());
    }
}
