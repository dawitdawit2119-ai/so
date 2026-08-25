package com.smartoffice.iam.domain.event;

import java.time.Instant;

/**
 * Domain events the IAM context publishes through the transactional outbox.
 * Event names are the RabbitMQ routing keys — part of the public contract,
 * additive changes only.
 */
public final class IamEvents {

    private IamEvents() {
    }

    public record EmployeeAssigned(String assignmentId, String employeeId, String positionId,
                                   String departmentId) {
        public static final String NAME = "iam.position.assigned";
    }

    public record DelegationCreated(String delegationId, String delegatorAssignmentId,
                                    String delegateEmployeeId, String positionId,
                                    Instant startDate, Instant endDate) {
        public static final String NAME = "iam.delegation.created";
    }

    public record DelegationAccepted(String delegationId, String positionId, String delegateEmployeeId) {
        public static final String NAME = "iam.delegation.accepted";
    }

    public record DelegationRejected(String delegationId, String positionId, String delegateEmployeeId) {
        public static final String NAME = "iam.delegation.rejected";
    }

    public record DelegationEnded(String delegationId, String positionId) {
        public static final String NAME = "iam.delegation.ended";
    }

    public record OrganizationDebarred(String organizationId) {
        public static final String NAME = "iam.organization.debarred";
    }
}
