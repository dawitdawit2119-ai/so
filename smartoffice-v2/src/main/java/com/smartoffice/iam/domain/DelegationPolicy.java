package com.smartoffice.iam.domain;

import com.smartoffice.kernel.error.ConflictException;
import com.smartoffice.kernel.error.InvalidRequestException;

import java.time.Instant;
import java.util.Collection;

/**
 * The delegation rules carried over from the legacy IAM service, validated in
 * the same order. Pure domain logic — all state is passed in.
 */
public final class DelegationPolicy {

    private DelegationPolicy() {
    }

    /**
     * @param delegatorAssignment  the assignment being delegated out
     * @param actingEmployeeId     the employee performing the request (must be the assignment's holder)
     * @param delegateEmployeeId   who the position is delegated to
     * @param delegateAssignments  the delegate's current active assignments
     * @param existingDelegations  open delegations already hanging off the position
     * @param startDate            requested delegation start
     * @param endDate              requested delegation end
     */
    public static void validateNewDelegation(PositionAssignment delegatorAssignment,
                                             String actingEmployeeId,
                                             String delegateEmployeeId,
                                             Collection<PositionAssignment> delegateAssignments,
                                             Collection<PositionDelegation> existingDelegations,
                                             Instant startDate,
                                             Instant endDate) {
        if (!delegatorAssignment.employeeId().equals(actingEmployeeId)) {
            throw new InvalidRequestException("can_not_delegate_to_other_employee",
                    "You may only delegate your own position");
        }
        if (delegatorAssignment.employeeId().equals(delegateEmployeeId)) {
            throw new InvalidRequestException("can_not_delegate_to_self",
                    "A position cannot be delegated to the employee who already holds it");
        }
        boolean delegateHoldsSamePosition = delegateAssignments.stream()
                .anyMatch(a -> a.positionId().equals(delegatorAssignment.positionId()) && a.isActive());
        if (delegateHoldsSamePosition) {
            throw new InvalidRequestException("employee_already_assigned_to_position",
                    "The delegate already holds this position");
        }
        boolean overlap = existingDelegations.stream()
                .anyMatch(d -> d.overlaps(startDate, endDate));
        if (overlap) {
            throw new ConflictException("delegator_has_active_delegation_for_period",
                    "The position already has a pending or active delegation overlapping this period");
        }
    }
}
