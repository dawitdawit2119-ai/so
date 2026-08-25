package com.smartoffice.iam.domain;

import com.smartoffice.kernel.error.ConflictException;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

/**
 * A person employed in the organization. Only the display name is a fixed
 * column; email, phone, national id, and any tenant-specific fields are
 * dynamic attributes declared through the schema engine.
 */
public class Employee {

    /** Well-known attributes tenants typically declare. */
    public static final String ATTR_EMAIL = "email";
    public static final String ATTR_PHONE = "phone";

    private final String id;
    private final String tenantId;
    private String displayName;
    private boolean active;
    private Map<String, Object> attributes;
    private final Instant createdAt;
    private Instant updatedAt;

    public static Employee create(String tenantId, String displayName, Map<String, Object> attributes) {
        return new Employee(UUID.randomUUID().toString(), tenantId, displayName, true,
                attributes, Instant.now(), Instant.now());
    }

    public Employee(String id, String tenantId, String displayName, boolean active,
                    Map<String, Object> attributes, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.displayName = displayName;
        this.active = active;
        this.attributes = attributes == null ? new LinkedHashMap<>() : new LinkedHashMap<>(attributes);
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public void rename(String newDisplayName) {
        this.displayName = newDisplayName;
        touch();
    }

    public void updateAttributes(Map<String, Object> validatedAttributes) {
        this.attributes = new LinkedHashMap<>(validatedAttributes);
        touch();
    }

    public void deactivate() {
        if (!active) {
            throw new ConflictException("employee_already_inactive", "Employee is already inactive");
        }
        this.active = false;
        touch();
    }

    public void activate() {
        if (active) {
            throw new ConflictException("employee_already_active", "Employee is already active");
        }
        this.active = true;
        touch();
    }

    public String email() {
        Object email = attributes.get(ATTR_EMAIL);
        return email == null ? null : String.valueOf(email);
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

    public String displayName() {
        return displayName;
    }

    public boolean active() {
        return active;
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
