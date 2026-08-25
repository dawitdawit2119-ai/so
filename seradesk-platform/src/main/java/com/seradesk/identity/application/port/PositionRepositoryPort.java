package com.seradesk.identity.application.port;

import com.seradesk.identity.domain.Position;

import java.util.List;
import java.util.Optional;

public interface PositionRepositoryPort {

    Position save(Position position);

    Optional<Position> findById(String tenantId, String id);

    /** Lookup without tenant scope — used by the published hierarchy API where the caller was already scoped. */
    Optional<Position> findById(String id);

    List<Position> findByDepartment(String tenantId, String departmentId);

    /** Positions that report directly to the given position. */
    List<Position> findDirectReports(String tenantId, String positionId);
}
