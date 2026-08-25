package com.seradesk.identity.domain;

import java.time.Instant;
import java.util.UUID;

/**
 * Attaches a role to a subject: a POSITION (everyone holding it, including
 * active delegates, inherits the role) or an EMPLOYEE (personal grant).
 * Subject types are open string codes.
 */
public record RoleAssignment(
        String id,
        String tenantId,
        String roleId,
        String subjectType,
        String subjectId,
        Instant createdAt
) {

    public static final String SUBJECT_POSITION = "POSITION";
    public static final String SUBJECT_EMPLOYEE = "EMPLOYEE";

    public static RoleAssignment of(String tenantId, String roleId, String subjectType, String subjectId) {
        return new RoleAssignment(UUID.randomUUID().toString(), tenantId, roleId,
                subjectType, subjectId, Instant.now());
    }
}
