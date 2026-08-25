package com.seradesk.identity;

/**
 * Read-only projection of an actor grant — either a position assignment or an
 * accepted delegation — shared across context boundaries. The {@code actorId}
 * is what the {@code x-current-position-id} header carries.
 */
public record ActorView(
        String actorId,
        String employeeId,
        String positionId,
        String departmentId,
        boolean active,
        boolean delegated
) {
}
