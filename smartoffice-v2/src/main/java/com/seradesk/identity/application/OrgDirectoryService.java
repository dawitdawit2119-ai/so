package com.seradesk.identity.application;

import com.seradesk.identity.ActorView;
import com.seradesk.identity.DepartmentView;
import com.seradesk.identity.OrgDirectoryApi;
import com.seradesk.identity.PositionView;
import com.seradesk.identity.application.port.DepartmentRepositoryPort;
import com.seradesk.identity.application.port.PositionAssignmentRepositoryPort;
import com.seradesk.identity.application.port.PositionDelegationRepositoryPort;
import com.seradesk.identity.application.port.PositionRepositoryPort;
import com.seradesk.identity.domain.Department;
import com.seradesk.identity.domain.Position;
import com.seradesk.core.context.RequestContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;

/**
 * Implementation of the published cross-context API. An actor id resolves to a
 * position assignment first, then to a delegation — matching how the
 * {@code x-current-position-id} header is issued.
 */
@Service
@Transactional(readOnly = true)
public class OrgDirectoryService implements OrgDirectoryApi {

    private final PositionRepositoryPort positions;
    private final DepartmentRepositoryPort departments;
    private final PositionAssignmentRepositoryPort assignments;
    private final PositionDelegationRepositoryPort delegations;

    public OrgDirectoryService(PositionRepositoryPort positions,
                               DepartmentRepositoryPort departments,
                               PositionAssignmentRepositoryPort assignments,
                               PositionDelegationRepositoryPort delegations) {
        this.positions = positions;
        this.departments = departments;
        this.assignments = assignments;
        this.delegations = delegations;
    }

    @Override
    public Optional<PositionView> findPosition(String positionId) {
        return positions.findById(positionId).map(OrgDirectoryService::toView);
    }

    @Override
    public Optional<DepartmentView> findDepartment(String departmentId) {
        String tenantId = RequestContextHolder.required().tenantId();
        return departments.findById(tenantId, departmentId).map(OrgDirectoryService::toView);
    }

    @Override
    public Optional<PositionView> findReportsToPosition(String positionId) {
        return positions.findById(positionId)
                .map(Position::reportsToPositionId)
                .filter(managerId -> managerId != null)
                .flatMap(positions::findById)
                .map(OrgDirectoryService::toView);
    }

    @Override
    public Optional<ActorView> findActor(String actorId) {
        Optional<ActorView> assignment = assignments.findById(actorId)
                .map(a -> new ActorView(a.id(), a.employeeId(), a.positionId(), a.departmentId(),
                        a.isActive(), false));
        if (assignment.isPresent()) {
            return assignment;
        }
        return delegations.findById(actorId)
                .map(d -> new ActorView(d.id(), d.delegateEmployeeId(), d.positionId(), d.departmentId(),
                        d.isActiveAt(Instant.now()), true));
    }

    @Override
    public boolean actorHoldsPosition(String actorId, String positionId) {
        return findActor(actorId)
                .filter(actor -> actor.positionId().equals(positionId))
                .map(ActorView::active)
                .orElse(false);
    }

    private static PositionView toView(Position position) {
        return new PositionView(position.id(), position.title(), position.departmentId(),
                position.reportsToPositionId(), position.active());
    }

    private static DepartmentView toView(Department department) {
        return new DepartmentView(department.id(), department.name(), department.organizationId(),
                department.parentDepartmentId(), department.referenceNumberPrefix(),
                department.attributes());
    }
}
