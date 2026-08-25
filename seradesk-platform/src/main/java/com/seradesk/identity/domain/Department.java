package com.seradesk.identity.domain;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

/**
 * A department (directorate, branch, team) inside an organization. Departments
 * form a tree via {@code parentDepartmentId}; subtree lookups are answered by
 * the closure table, not by recursive queries.
 *
 * Descriptive fields beyond the name live in {@code attributes} (dynamic
 * schema) — e.g. a letter reference-number prefix, location, cost center.
 */
public class Department {

    /** Well-known attribute: the prefix this department stamps on letter reference numbers. */
    public static final String ATTR_REFERENCE_NUMBER_PREFIX = "referenceNumberPrefix";

    private final String id;
    private final String tenantId;
    private final String organizationId;
    private final String parentDepartmentId;
    private String name;
    private Map<String, Object> attributes;
    private final Instant createdAt;
    private Instant updatedAt;

    public static Department create(String tenantId, String organizationId, String parentDepartmentId,
                                    String name, Map<String, Object> attributes) {
        return new Department(UUID.randomUUID().toString(), tenantId, organizationId, parentDepartmentId,
                name, attributes, Instant.now(), Instant.now());
    }

    public Department(String id, String tenantId, String organizationId, String parentDepartmentId,
                      String name, Map<String, Object> attributes, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.organizationId = organizationId;
        this.parentDepartmentId = parentDepartmentId;
        this.name = name;
        this.attributes = attributes == null ? new LinkedHashMap<>() : new LinkedHashMap<>(attributes);
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public void rename(String newName) {
        this.name = newName;
        touch();
    }

    public void updateAttributes(Map<String, Object> validatedAttributes) {
        this.attributes = new LinkedHashMap<>(validatedAttributes);
        touch();
    }

    public String referenceNumberPrefix() {
        Object prefix = attributes.get(ATTR_REFERENCE_NUMBER_PREFIX);
        return prefix == null ? null : String.valueOf(prefix);
    }

    private void touch() {
        this.updatedAt = Instant.now();
    }

    public String id() {
        return id;
    }

    public String tenantId() {
        return tenantId;
    }

    public String organizationId() {
        return organizationId;
    }

    public String parentDepartmentId() {
        return parentDepartmentId;
    }

    public String name() {
        return name;
    }

    public Map<String, Object> attributes() {
        return Map.copyOf(attributes);
    }

    public Instant createdAt() {
        return createdAt;
    }

    public Instant updatedAt() {
        return updatedAt;
    }
}
