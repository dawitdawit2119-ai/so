package com.seradesk.identity.domain;

import java.time.Instant;
import java.util.UUID;

/**
 * A DB-backed login session. Sessions are stateful on purpose (the legacy
 * design carried over): revocation is real and immediate, expiry is
 * materialized lazily on first touch after the deadline, and privilege changes
 * (accepting a delegation) force both parties to re-authenticate.
 *
 * Only the SHA-256 hash of the token is stored — a database leak does not
 * leak usable tokens.
 */
public class Session {

    public static final String STATUS_ACTIVE = "ACTIVE";
    public static final String STATUS_EXPIRED = "EXPIRED";
    public static final String STATUS_REVOKED = "REVOKED";

    private final String id;
    private final String tenantId;
    private final String userAccountId;
    private final String employeeId;
    private final String tokenHash;
    private String status;
    private final Instant expiresAt;
    private final Instant createdAt;
    private Instant updatedAt;

    public static Session open(String tenantId, String userAccountId, String employeeId,
                               String tokenHash, Instant expiresAt) {
        return new Session(UUID.randomUUID().toString(), tenantId, userAccountId, employeeId,
                tokenHash, STATUS_ACTIVE, expiresAt, Instant.now(), Instant.now());
    }

    public Session(String id, String tenantId, String userAccountId, String employeeId, String tokenHash,
                   String status, Instant expiresAt, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.userAccountId = userAccountId;
        this.employeeId = employeeId;
        this.tokenHash = tokenHash;
        this.status = status;
        this.expiresAt = expiresAt;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    /** True when usable; expiry past the deadline is materialized by the caller via {@link #markExpired()}. */
    public boolean isUsableAt(Instant at) {
        return STATUS_ACTIVE.equals(status) && at.isBefore(expiresAt);
    }

    public boolean isPastExpiry(Instant at) {
        return !at.isBefore(expiresAt);
    }

    public void markExpired() {
        this.status = STATUS_EXPIRED;
        touch();
    }

    public void revoke() {
        this.status = STATUS_REVOKED;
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

    public String userAccountId() {
        return userAccountId;
    }

    public String employeeId() {
        return employeeId;
    }

    public String tokenHash() {
        return tokenHash;
    }

    public String status() {
        return status;
    }

    public Instant expiresAt() {
        return expiresAt;
    }

    public Instant createdAt() {
        return createdAt;
    }

    public Instant updatedAt() {
        return updatedAt;
    }
}
