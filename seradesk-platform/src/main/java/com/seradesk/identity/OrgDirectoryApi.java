package com.seradesk.identity;

import java.util.Optional;

/**
 * Published API of the People context. This is the ONLY way other bounded
 * contexts (Record, DMS, Workflow, ...) may resolve organizational structure —
 * cross-context SQL joins into the {@code people} schema are forbidden.
 */
public interface OrgDirectoryApi {

    Optional<PositionView> findPosition(String positionId);

    Optional<DepartmentView> findDepartment(String departmentId);

    /** The manager position this one reports to; empty at the top of the org chart. */
    Optional<PositionView> findReportsToPosition(String positionId);

    /** Resolve an actor grant id (assignment or delegation) to its view. */
    Optional<ActorView> findActor(String actorId);

    /**
     * Whether the actor grant is active and currently entitles its holder to
     * act on the given position — the guard the Record workflow applies before
     * letting an actor take an approval step.
     */
    boolean actorHoldsPosition(String actorId, String positionId);
}
