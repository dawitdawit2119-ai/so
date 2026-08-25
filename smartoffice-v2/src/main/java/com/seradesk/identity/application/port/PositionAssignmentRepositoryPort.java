package com.seradesk.identity.application.port;

import com.seradesk.identity.domain.PositionAssignment;

import java.util.List;
import java.util.Optional;

public interface PositionAssignmentRepositoryPort {

    PositionAssignment save(PositionAssignment assignment);

    Optional<PositionAssignment> findById(String tenantId, String id);

    /** Lookup without tenant scope — used by the published hierarchy API. */
    Optional<PositionAssignment> findById(String id);

    List<PositionAssignment> findActiveByEmployee(String tenantId, String employeeId);

    List<PositionAssignment> findActiveByPosition(String tenantId, String positionId);
}
