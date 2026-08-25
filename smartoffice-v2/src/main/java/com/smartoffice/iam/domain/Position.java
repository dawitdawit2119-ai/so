package com.smartoffice.iam.domain;

import com.smartoffice.kernel.error.InvalidRequestException;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

/**
 * A post on the org chart (Director General, Team Lead, Senior Expert).
 * {@code reportsToPositionId} is the manager position in the reporting line —
 * and that chain IS the approval route for standard letter workflows; there is
 * no separately stored route.
 */
public class Position {

    private final String id;
    private final String tenantId;
    private final String departmentId;
    private String reportsToPositionId;
    private String title;
    private boolean active;
    private Map<String, Object> attributes;
    private final Instant createdAt;
    private Instant updatedAt;

    public static Position create(String tenantId, String departmentId, String reportsToPositionId,
                                  String title, Map<String, Object> attributes) {
        return new Position(UUID.randomUUID().toString(), tenantId, departmentId, reportsToPositionId,
                title, true, attributes, Instant.now(), Instant.now());
    }

    public Position(String id, String tenantId, String departmentId, String reportsToPositionId, String title,
                    boolean active, Map<String, Object> attributes, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.departmentId = departmentId;
        this.reportsToPositionId = reportsToPositionId;
        this.title = title;
        this.active = active;
        this.attributes = attributes == null ? new LinkedHashMap<>() : new LinkedHashMap<>(attributes);
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    /** Restructuring: change who this position reports to. It can never report to itself. */
    public void changeReportsTo(String newReportsToPositionId) {
        if (id.equals(newReportsToPositionId)) {
            throw new InvalidRequestException("position_can_not_report_to_itself",
                    "A position cannot report to itself");
        }
        this.reportsToPositionId = newReportsToPositionId;
        touch();
    }

    public void retitle(String newTitle) {
        this.title = newTitle;
        touch();
    }

    public void updateAttributes(Map<String, Object> validatedAttributes) {
        this.attributes = new LinkedHashMap<>(validatedAttributes);
        touch();
    }

    public void deactivate() {
        this.active = false;
        touch();
    }

    public void activate() {
        this.active = true;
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

    public String departmentId() {
        return departmentId;
    }

    public String reportsToPositionId() {
        return reportsToPositionId;
    }

    public String title() {
        return title;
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
