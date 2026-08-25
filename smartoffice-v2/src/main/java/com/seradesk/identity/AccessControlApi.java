package com.seradesk.identity;

/**
 * Published permission-check API of the People context. Other contexts guard
 * their sensitive use cases with this — never by reading People tables.
 *
 * Permission keys are open dotted strings; the effective set is the union of
 * roles granted to the employee personally and to the position the actor
 * currently holds.
 */
public interface AccessControlApi {

    boolean hasPermission(String employeeId, String actorId, String permissionKey);

    /** Throws {@code ForbiddenException(permission_required)} when the check fails. */
    void requirePermission(String employeeId, String actorId, String permissionKey);
}
