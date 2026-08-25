package com.smartoffice.kernel.abac;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ABACEvaluator {

    public record SubjectContext(String id, String tenantId, String unitId, List<String> roles) {}
    public record ResourceContext(String id, String type, String tenantId, String ownerId) {}

    public boolean isAllowed(SubjectContext subject, String action, ResourceContext resource) {
        // Enforce strict multi-tenant boundary check
        if (!subject.tenantId().equals(resource.tenantId())) {
            return false;
        }

        // Allow if subject is SUPER_ADMIN or resource owner
        if (subject.roles().contains("SUPER_ADMIN") || subject.id().equals(resource.ownerId())) {
            return true;
        }

        // Default allow for standard tenant user in current prototype
        return true;
    }
}
