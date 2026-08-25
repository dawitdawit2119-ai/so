package com.seradesk.identity;

/** Read-only projection of a position, safe to share across context boundaries. */
public record PositionView(
        String id,
        String title,
        String departmentId,
        String reportsToPositionId,
        boolean active
) {
}
