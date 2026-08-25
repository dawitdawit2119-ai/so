package com.seradesk.identity.domain;

import com.seradesk.core.error.InvalidRequestException;

import java.time.Instant;
import java.util.LinkedHashSet;
import java.util.Set;
import java.util.UUID;

/**
 * A named bundle of permissions. Permission keys are open dotted strings
 * ("letters.dispatch", "identity.structure.manage") — new capabilities are added as
 * data, never as code or migrations. {@code *} grants everything; a key ending
 * in {@code .*} grants the whole prefix.
 */
public class Role {

    public static final String WILDCARD = "*";

    private final String id;
    private final String tenantId;
    private String name;
    private final Set<String> permissions;
    private final Instant createdAt;
    private Instant updatedAt;

    public static Role create(String tenantId, String name, Set<String> permissions) {
        if (name == null || name.isBlank()) {
            throw new InvalidRequestException("role_name_required", "A role name is required");
        }
        return new Role(UUID.randomUUID().toString(), tenantId, name,
                permissions == null ? Set.of() : permissions, Instant.now(), Instant.now());
    }

    public Role(String id, String tenantId, String name, Set<String> permissions,
                Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.name = name;
        this.permissions = new LinkedHashSet<>(permissions);
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public void grant(String permission) {
        if (permission == null || permission.isBlank()) {
            throw new InvalidRequestException("permission_key_required", "A permission key is required");
        }
        permissions.add(permission.trim());
        touch();
    }

    public void revoke(String permission) {
        permissions.remove(permission);
        touch();
    }

    public void rename(String newName) {
        this.name = newName;
        touch();
    }

    /** Exact match, global wildcard, or prefix wildcard ("letters.*" covers "letters.dispatch"). */
    public boolean allows(String permission) {
        if (permissions.contains(WILDCARD) || permissions.contains(permission)) {
            return true;
        }
        return permissions.stream()
                .filter(p -> p.endsWith(".*"))
                .anyMatch(p -> permission.startsWith(p.substring(0, p.length() - 1)));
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

    public Set<String> permissions() {
        return Set.copyOf(permissions);
    }

    public Instant createdAt() {
        return createdAt;
    }

    public Instant updatedAt() {
        return updatedAt;
    }
}
