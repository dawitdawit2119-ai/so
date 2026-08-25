package com.smartoffice.record.application.port;

import com.smartoffice.record.domain.ApprovalFlow;

import java.util.List;
import java.util.Optional;

public interface ApprovalFlowRepositoryPort {

    ApprovalFlow save(ApprovalFlow flow);

    Optional<ApprovalFlow> findById(String tenantId, String id);

    Optional<ApprovalFlow> findActiveByLetter(String tenantId, String letterId);

    /** The approval queue of a position: active flows currently waiting on it. */
    List<ApprovalFlow> findActiveByApproverPosition(String tenantId, String positionId);

    /** All active flows across tenants — the escalation worker's scan set. */
    List<ApprovalFlow> findAllActive();
}
