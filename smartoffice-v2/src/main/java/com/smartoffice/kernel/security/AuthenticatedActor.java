package com.smartoffice.kernel.security;

/**
 * The identity a valid session token resolves to: the session, the employee
 * behind it, and (when the request carries an actor header) the validated
 * position assignment/delegation the employee is acting as.
 */
public record AuthenticatedActor(
        String sessionId,
        String tenantId,
        String employeeId,
        String actorId
) {
}
