package com.seradesk.identity;

import java.util.Map;

/**
 * Read-only projection of a department, safe to share across context
 * boundaries. Attributes are the department's dynamic (schema-engine) fields —
 * e.g. escalation thresholds, reference-number prefix.
 */
public record DepartmentView(
        String id,
        String name,
        String organizationId,
        String parentDepartmentId,
        String referenceNumberPrefix,
        Map<String, Object> attributes
) {
}
