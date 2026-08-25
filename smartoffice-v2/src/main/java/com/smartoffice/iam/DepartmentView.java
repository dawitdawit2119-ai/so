package com.smartoffice.iam;

/** Read-only projection of a department, safe to share across context boundaries. */
public record DepartmentView(
        String id,
        String name,
        String organizationId,
        String parentDepartmentId,
        String referenceNumberPrefix
) {
}
