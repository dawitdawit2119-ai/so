package com.seradesk.letters.domain;

import com.seradesk.core.error.InvalidRequestException;

import java.time.Instant;
import java.util.UUID;

/**
 * A free-form letterhead layout designed on the canvas studio: positioned
 * text blocks, images (logos, seals), and placeholders, stored as an opaque
 * layout JSON the frontend editor owns. Scoped to a department, or tenant-wide
 * when {@code departmentId} is null.
 */
public class LetterTemplate {

    public static final String STATUS_DRAFT = "DRAFT";
    public static final String STATUS_ACTIVE = "ACTIVE";
    public static final String STATUS_ARCHIVED = "ARCHIVED";

    private final String id;
    private final String tenantId;
    private final String departmentId;
    private String name;
    private String layoutJson;
    private String status;
    private final Instant createdAt;
    private Instant updatedAt;

    public static LetterTemplate create(String tenantId, String departmentId, String name,
                                        String layoutJson) {
        if (name == null || name.isBlank()) {
            throw new InvalidRequestException("template_name_required", "A template name is required");
        }
        return new LetterTemplate(UUID.randomUUID().toString(), tenantId, departmentId, name,
                layoutJson == null ? "{}" : layoutJson, STATUS_DRAFT, Instant.now(), Instant.now());
    }

    public LetterTemplate(String id, String tenantId, String departmentId, String name,
                          String layoutJson, String status, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.departmentId = departmentId;
        this.name = name;
        this.layoutJson = layoutJson;
        this.status = status;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public void rename(String newName) {
        this.name = newName;
        touch();
    }

    public void updateLayout(String newLayoutJson) {
        this.layoutJson = newLayoutJson == null ? "{}" : newLayoutJson;
        touch();
    }

    /** Publishing a template makes it the effective one for its scope. */
    public void activate() {
        this.status = STATUS_ACTIVE;
        touch();
    }

    public void archive() {
        this.status = STATUS_ARCHIVED;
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

    public String name() {
        return name;
    }

    public String layoutJson() {
        return layoutJson;
    }

    public String status() {
        return status;
    }

    public Instant createdAt() {
        return createdAt;
    }

    public Instant updatedAt() {
        return updatedAt;
    }
}
