package com.seradesk.identity.application.port;

import com.seradesk.identity.domain.PositionDelegation;

import java.util.List;
import java.util.Optional;

public interface PositionDelegationRepositoryPort {

    PositionDelegation save(PositionDelegation delegation);

    Optional<PositionDelegation> findById(String tenantId, String id);

    /** Lookup without tenant scope — used by the published hierarchy API. */
    Optional<PositionDelegation> findById(String id);

    /** PENDING or ACTIVE delegations hanging off a position. */
    List<PositionDelegation> findOpenByPosition(String tenantId, String positionId);

    /** Delegations where the given employee is the delegate. */
    List<PositionDelegation> findByDelegateEmployee(String tenantId, String employeeId);

    /** Delegations created off the given delegator assignment. */
    List<PositionDelegation> findByDelegatorAssignment(String tenantId, String delegatorAssignmentId);
}
