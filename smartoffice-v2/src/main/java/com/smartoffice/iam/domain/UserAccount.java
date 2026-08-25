package com.smartoffice.iam.domain;

import com.smartoffice.kernel.error.ConflictException;

import java.time.Instant;
import java.util.UUID;

/**
 * Login credentials for an employee. Kept separate from {@link Employee} so
 * identity (who a person is) and access (how they sign in) evolve
 * independently — an employee may exist long before they can log in.
 */
public class UserAccount {

    public static final String STATUS_ACTIVE = "ACTIVE";
    public static final String STATUS_DISABLED = "DISABLED";

    private final String id;
    private final String tenantId;
    private final String employeeId;
    private final String email;
    private String passwordHash;
    private String status;
    private final Instant createdAt;
    private Instant updatedAt;

    public static UserAccount create(String tenantId, String employeeId, String email, String passwordHash) {
        return new UserAccount(UUID.randomUUID().toString(), tenantId, employeeId,
                email.toLowerCase().trim(), passwordHash, STATUS_ACTIVE, Instant.now(), Instant.now());
    }

    public UserAccount(String id, String tenantId, String employeeId, String email, String passwordHash,
                       String status, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.employeeId = employeeId;
        this.email = email;
        this.passwordHash = passwordHash;
        this.status = status;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public void changePassword(String newPasswordHash) {
        this.passwordHash = newPasswordHash;
        touch();
    }

    public void disable() {
        if (STATUS_DISABLED.equals(status)) {
            throw new ConflictException("account_already_disabled", "Account is already disabled");
        }
        this.status = STATUS_DISABLED;
        touch();
    }

    public void enable() {
        this.status = STATUS_ACTIVE;
        touch();
    }

    public boolean isActive() {
        return STATUS_ACTIVE.equals(status);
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

    public String employeeId() {
        return employeeId;
    }

    public String email() {
        return email;
    }

    public String passwordHash() {
        return passwordHash;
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
