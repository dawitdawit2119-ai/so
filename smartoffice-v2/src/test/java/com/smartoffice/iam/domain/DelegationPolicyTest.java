package com.smartoffice.iam.domain;

import com.smartoffice.kernel.error.ConflictException;
import com.smartoffice.kernel.error.InvalidRequestException;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class DelegationPolicyTest {

    private final Instant start = Instant.now().plus(1, ChronoUnit.DAYS);
    private final Instant end = Instant.now().plus(10, ChronoUnit.DAYS);

    private PositionAssignment assignment(String employeeId, String positionId) {
        return PositionAssignment.create("tenant-1", employeeId, positionId, "dept-1");
    }

    @Test
    void validDelegationPasses() {
        PositionAssignment delegator = assignment("emp-1", "pos-1");
        assertDoesNotThrow(() -> DelegationPolicy.validateNewDelegation(
                delegator, "emp-1", "emp-2", List.of(assignment("emp-2", "pos-2")), List.of(), start, end));
    }

    @Test
    void cannotDelegateSomeoneElsesPosition() {
        PositionAssignment delegator = assignment("emp-1", "pos-1");
        InvalidRequestException ex = assertThrows(InvalidRequestException.class,
                () -> DelegationPolicy.validateNewDelegation(
                        delegator, "emp-99", "emp-2", List.of(), List.of(), start, end));
        assertEquals("can_not_delegate_to_other_employee", ex.code());
    }

    @Test
    void cannotDelegateToSelf() {
        PositionAssignment delegator = assignment("emp-1", "pos-1");
        InvalidRequestException ex = assertThrows(InvalidRequestException.class,
                () -> DelegationPolicy.validateNewDelegation(
                        delegator, "emp-1", "emp-1", List.of(), List.of(), start, end));
        assertEquals("can_not_delegate_to_self", ex.code());
    }

    @Test
    void cannotDelegateToHolderOfSamePosition() {
        PositionAssignment delegator = assignment("emp-1", "pos-1");
        PositionAssignment delegateAlreadyHoldsIt = assignment("emp-2", "pos-1");
        InvalidRequestException ex = assertThrows(InvalidRequestException.class,
                () -> DelegationPolicy.validateNewDelegation(
                        delegator, "emp-1", "emp-2", List.of(delegateAlreadyHoldsIt), List.of(), start, end));
        assertEquals("employee_already_assigned_to_position", ex.code());
    }

    @Test
    void overlappingDelegationPeriodIsRejected() {
        PositionAssignment delegator = assignment("emp-1", "pos-1");
        PositionDelegation existing = PositionDelegation.create("tenant-1", delegator.id(), "emp-3",
                "pos-1", "dept-1", null, start, end);
        ConflictException ex = assertThrows(ConflictException.class,
                () -> DelegationPolicy.validateNewDelegation(
                        delegator, "emp-1", "emp-2", List.of(),
                        List.of(existing), start.plus(2, ChronoUnit.DAYS), end.plus(2, ChronoUnit.DAYS)));
        assertEquals("delegator_has_active_delegation_for_period", ex.code());
    }

    @Test
    void endedDelegationDoesNotBlockNewOne() {
        PositionAssignment delegator = assignment("emp-1", "pos-1");
        PositionDelegation existing = PositionDelegation.create("tenant-1", delegator.id(), "emp-3",
                "pos-1", "dept-1", null, start, end);
        existing.accept();
        existing.end();
        assertDoesNotThrow(() -> DelegationPolicy.validateNewDelegation(
                delegator, "emp-1", "emp-2", List.of(), List.of(existing), start, end));
    }

    @Test
    void delegationLifecycleEnforcesOrder() {
        PositionDelegation delegation = PositionDelegation.create("tenant-1", "assign-1", "emp-2",
                "pos-1", "dept-1", null, start, end);
        assertEquals(PositionDelegation.STATUS_PENDING, delegation.status());

        ConflictException notActive = assertThrows(ConflictException.class, delegation::end);
        assertEquals("delegation_not_active", notActive.code());

        delegation.accept();
        assertEquals(PositionDelegation.STATUS_ACTIVE, delegation.status());

        ConflictException notPending = assertThrows(ConflictException.class, delegation::accept);
        assertEquals("delegation_not_pending", notPending.code());

        delegation.end();
        assertEquals(PositionDelegation.STATUS_ENDED, delegation.status());
    }
}
