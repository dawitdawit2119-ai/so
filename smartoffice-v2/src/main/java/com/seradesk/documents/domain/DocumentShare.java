package com.seradesk.documents.domain;

import java.time.Instant;
import java.util.UUID;

/**
 * A grant of access to a document — to an EMPLOYEE (personal) or a POSITION
 * (whoever holds it). Subject types and permissions are open string codes.
 */
public record DocumentShare(
        String id,
        String tenantId,
        String documentId,
        String subjectType,
        String subjectId,
        String permission,
        String createdByActorId,
        Instant createdAt
) {

    public static final String SUBJECT_EMPLOYEE = "EMPLOYEE";
    public static final String SUBJECT_POSITION = "POSITION";
    public static final String PERMISSION_VIEW = "VIEW";

    public static DocumentShare of(String tenantId, String documentId, String subjectType,
                                   String subjectId, String permission, String createdByActorId) {
        return new DocumentShare(UUID.randomUUID().toString(), tenantId, documentId, subjectType,
                subjectId, permission == null ? PERMISSION_VIEW : permission,
                createdByActorId, Instant.now());
    }
}
