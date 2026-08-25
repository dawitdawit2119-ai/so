package com.seradesk.reservations.domain;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

/**
 * Something that can be reserved for a time slot: a meeting room, a vehicle,
 * a venue. Resource types are open string codes; descriptive fields (capacity,
 * location, hourly rate) are dynamic attributes.
 */
public class BookableResource {

    private final String id;
    private final String tenantId;
    private String name;
    private final String resourceType;
    private final String departmentId;
    private boolean active;
    private Map<String, Object> attributes;
    private final Instant createdAt;
    private Instant updatedAt;

    public static BookableResource create(String tenantId, String name, String resourceType,
                                          String departmentId, Map<String, Object> attributes) {
        return new BookableResource(UUID.randomUUID().toString(), tenantId, name, resourceType,
                departmentId, true, attributes, Instant.now(), Instant.now());
    }

    public BookableResource(String id, String tenantId, String name, String resourceType,
                            String departmentId, boolean active, Map<String, Object> attributes,
                            Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.name = name;
        this.resourceType = resourceType;
        this.departmentId = departmentId;
        this.active = active;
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
        this.active = true;
        touch();
    }

    public void deactivate() {
        this.active = false;
        touch();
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

    public String resourceType() {
        return resourceType;
    }

    public String departmentId() {
        return departmentId;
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
