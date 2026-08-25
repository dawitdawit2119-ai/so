package com.smartoffice.iam.domain;

import com.smartoffice.kernel.error.ConflictException;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

/**
 * Aggregate root: a tenant organization (ministry, agency, company).
 *
 * Only structural identity is fixed (id, name, lifecycle status); every other
 * field lives in {@code attributes} and is declared per tenant through the
 * dynamic schema engine — added and removed at runtime, no migrations.
 * Status is an open string code, not an enum, so new lifecycle states can be
 * introduced as data.
 */
public class Organization {

    public static final String STATUS_ACTIVE = "ACTIVE";
    /** Suspended: members of a debarred organization must be refused login. */
    public static final String STATUS_DEBARRED = "DEBARRED";

    private final String id;
    private final String tenantId;
    private String name;
    private String status;
    private Map<String, Object> attributes;
    private final Instant createdAt;
    private Instant updatedAt;

    public static Organization create(String tenantId, String name, Map<String, Object> attributes) {
        return new Organization(UUID.randomUUID().toString(), tenantId, name, STATUS_ACTIVE,
                attributes, Instant.now(), Instant.now());
    }

    public Organization(String id, String tenantId, String name, String status,
                        Map<String, Object> attributes, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.name = name;
        this.status = status;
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

    public void activate() {
        if (STATUS_ACTIVE.equals(status)) {
            throw new ConflictException("organization_already_active", "Organization is already active");
        }
        this.status = STATUS_ACTIVE;
        touch();
    }

    public void debar() {
        if (STATUS_DEBARRED.equals(status)) {
            throw new ConflictException("organization_already_debarred", "Organization is already debarred");
        }
        this.status = STATUS_DEBARRED;
        touch();
    }

    public boolean isDebarred() {
        return STATUS_DEBARRED.equals(status);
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

    public String name() {
        return name;
    }

    public String status() {
        return status;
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
