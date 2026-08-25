package com.smartoffice.record.application.port;

import com.smartoffice.record.domain.ApprovalAction;

import java.util.List;
import java.util.Optional;

public interface ApprovalActionRepositoryPort {

    ApprovalAction save(ApprovalAction action);

    List<ApprovalAction> findByLetter(String tenantId, String letterId);

    /** The most recent action on a letter — the escalation clock's basis. */
    Optional<ApprovalAction> findLatestByLetter(String tenantId, String letterId);
}
