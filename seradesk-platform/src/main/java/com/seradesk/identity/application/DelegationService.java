package com.seradesk.identity.application;

import com.seradesk.identity.application.port.EmployeeRepositoryPort;
import com.seradesk.identity.application.port.PositionAssignmentRepositoryPort;
import com.seradesk.identity.application.port.PositionDelegationRepositoryPort;
import com.seradesk.identity.application.port.SessionRepositoryPort;
import com.seradesk.identity.domain.DelegationPolicy;
import com.seradesk.identity.domain.PositionAssignment;
import com.seradesk.identity.domain.PositionDelegation;
import com.seradesk.identity.domain.event.IdentityEvents;
import com.seradesk.core.context.RequestContext;
import com.seradesk.core.context.RequestContextHolder;
import com.seradesk.core.error.ForbiddenException;
import com.seradesk.core.error.InvalidRequestException;
import com.seradesk.core.error.NotFoundException;
import com.seradesk.core.outbox.TransactionalOutboxPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;

/**
 * Delegation lifecycle: create (PENDING) → accept/reject → end. The rules live
 * in {@link DelegationPolicy}; this service loads state, applies them, and
 * stages the outcome events.
 */
@Service
public class DelegationService {

    private final PositionAssignmentRepositoryPort assignments;
    private final PositionDelegationRepositoryPort delegations;
    private final EmployeeRepositoryPort employees;
    private final SessionRepositoryPort sessions;
    private final TransactionalOutboxPublisher outbox;

    public DelegationService(PositionAssignmentRepositoryPort assignments,
                             PositionDelegationRepositoryPort delegations,
                             EmployeeRepositoryPort employees,
                             SessionRepositoryPort sessions,
                             TransactionalOutboxPublisher outbox) {
        this.assignments = assignments;
        this.delegations = delegations;
        this.employees = employees;
        this.sessions = sessions;
        this.outbox = outbox;
    }

    @Transactional
    public PositionDelegation delegate(String delegatorAssignmentId, String delegateEmployeeId,
                                       String delegationLetterRecordId, Instant startDate, Instant endDate) {
        String tenantId = RequestContextHolder.required().tenantId();

        PositionAssignment delegatorAssignment = assignments.findById(tenantId, delegatorAssignmentId)
                .orElseThrow(() -> NotFoundException.of("position_assignment", delegatorAssignmentId));
        employees.findById(tenantId, delegateEmployeeId)
                .orElseThrow(() -> NotFoundException.of("employee", delegateEmployeeId));

        String actingEmployeeId = actingEmployeeId(tenantId);
        List<PositionAssignment> delegateAssignments =
                assignments.findActiveByEmployee(tenantId, delegateEmployeeId);
        List<PositionDelegation> existing =
                delegations.findOpenByPosition(tenantId, delegatorAssignment.positionId());

        DelegationPolicy.validateNewDelegation(delegatorAssignment, actingEmployeeId, delegateEmployeeId,
                delegateAssignments, existing, startDate, endDate);

        PositionDelegation delegation = delegations.save(PositionDelegation.create(
                tenantId, delegatorAssignment.id(), delegateEmployeeId,
                delegatorAssignment.positionId(), delegatorAssignment.departmentId(),
                delegationLetterRecordId, startDate, endDate));

        outbox.stage(IdentityEvents.DelegationCreated.NAME, "PositionDelegation", delegation.id(),
                new IdentityEvents.DelegationCreated(delegation.id(), delegatorAssignment.id(), delegateEmployeeId,
                        delegatorAssignment.positionId(), startDate, endDate));
        return delegation;
    }

    /** Pre-check used by the frontend before showing the delegation form. */
    @Transactional(readOnly = true)
    public Map<String, Object> canDelegate(String delegatorAssignmentId) {
        String tenantId = RequestContextHolder.required().tenantId();
        PositionAssignment assignment = assignments.findById(tenantId, delegatorAssignmentId)
                .orElseThrow(() -> NotFoundException.of("position_assignment", delegatorAssignmentId));

        List<PositionDelegation> open = delegations.findOpenByPosition(tenantId, assignment.positionId());
        if (open.isEmpty()) {
            return Map.of("canDelegate", true);
        }
        PositionDelegation blocking = open.get(0);
        String reason = PositionDelegation.STATUS_PENDING.equals(blocking.status())
                ? "user_has_pending_delegation" : "user_has_active_delegation";
        return Map.of(
                "canDelegate", false,
                "reason", reason,
                "blockingDelegationId", blocking.id(),
                "startDate", String.valueOf(blocking.startDate()),
                "endDate", String.valueOf(blocking.endDate()));
    }

    @Transactional
    public PositionDelegation accept(String delegationId) {
        String tenantId = RequestContextHolder.required().tenantId();
        PositionDelegation delegation = loadForDelegate(delegationId);
        delegation.accept();
        PositionDelegation saved = delegations.save(delegation);

        // Legacy rule: acceptance changes both parties' effective privileges,
        // so every session of the delegator and the delegate is revoked and
        // both must sign in again with their new position context.
        String delegatorEmployeeId = assignments.findById(tenantId, delegation.delegatorAssignmentId())
                .map(PositionAssignment::employeeId)
                .orElse(null);
        sessions.revokeAllForEmployees(tenantId,
                delegatorEmployeeId == null
                        ? java.util.List.of(delegation.delegateEmployeeId())
                        : java.util.List.of(delegatorEmployeeId, delegation.delegateEmployeeId()));

        outbox.stage(IdentityEvents.DelegationAccepted.NAME, "PositionDelegation", delegationId,
                new IdentityEvents.DelegationAccepted(delegationId, delegation.positionId(),
                        delegation.delegateEmployeeId()));
        return saved;
    }

    @Transactional
    public PositionDelegation reject(String delegationId) {
        PositionDelegation delegation = loadForDelegate(delegationId);
        delegation.reject();
        PositionDelegation saved = delegations.save(delegation);
        outbox.stage(IdentityEvents.DelegationRejected.NAME, "PositionDelegation", delegationId,
                new IdentityEvents.DelegationRejected(delegationId, delegation.positionId(),
                        delegation.delegateEmployeeId()));
        return saved;
    }

    @Transactional
    public PositionDelegation end(String delegationId) {
        PositionDelegation delegation = load(delegationId);
        delegation.end();
        PositionDelegation saved = delegations.save(delegation);
        outbox.stage(IdentityEvents.DelegationEnded.NAME, "PositionDelegation", delegationId,
                new IdentityEvents.DelegationEnded(delegationId, delegation.positionId()));
        return saved;
    }

    @Transactional
    public PositionDelegation extend(String delegationId, Instant newEndDate) {
        PositionDelegation delegation = load(delegationId);
        delegation.extend(newEndDate);
        return delegations.save(delegation);
    }

    /** Delegations where the given employee is acting for someone else. */
    @Transactional(readOnly = true)
    public List<PositionDelegation> myDelegatedPositions(String employeeId) {
        return delegations.findByDelegateEmployee(RequestContextHolder.required().tenantId(), employeeId);
    }

    /** Delegations the given assignment has handed out. */
    @Transactional(readOnly = true)
    public List<PositionDelegation> myDelegates(String delegatorAssignmentId) {
        return delegations.findByDelegatorAssignment(
                RequestContextHolder.required().tenantId(), delegatorAssignmentId);
    }

    private PositionDelegation load(String delegationId) {
        String tenantId = RequestContextHolder.required().tenantId();
        return delegations.findById(tenantId, delegationId)
                .orElseThrow(() -> new NotFoundException("delegation_not_found",
                        "Delegation " + delegationId + " was not found"));
    }

    /**
     * The acting employee, resolved from the actor header. Delegating on
     * someone else's behalf is forbidden — the legacy rule
     * {@code can_not_delegate_to_other_employee}.
     */
    private String actingEmployeeId(String tenantId) {
        String actorId = RequestContextHolder.required().employeePositionId();
        if (actorId == null) {
            throw new InvalidRequestException("current_position_header_required",
                    "The " + RequestContext.HEADER_POSITION_ID + " header is required for delegation actions");
        }
        PositionAssignment acting = assignments.findById(tenantId, actorId)
                .orElseThrow(() -> NotFoundException.of("position_assignment", actorId));
        return acting.employeeId();
    }

    private PositionDelegation loadForDelegate(String delegationId) {
        PositionDelegation delegation = load(delegationId);
        String tenantId = RequestContextHolder.required().tenantId();
        String actorId = RequestContextHolder.required().employeePositionId();
        if (actorId != null) {
            PositionAssignment acting = assignments.findById(tenantId, actorId).orElse(null);
            if (acting != null && !acting.employeeId().equals(delegation.delegateEmployeeId())) {
                throw new ForbiddenException("only_delegate_can_respond",
                        "Only the delegate may accept or reject this delegation");
            }
        }
        return delegation;
    }
}
