package com.smartoffice.record.application.port;

import com.smartoffice.record.domain.ApprovalAction;

import java.util.List;

public interface ApprovalActionRepositoryPort {

    ApprovalAction save(ApprovalAction action);

    List<ApprovalAction> findByLetter(String tenantId, String letterId);
}
