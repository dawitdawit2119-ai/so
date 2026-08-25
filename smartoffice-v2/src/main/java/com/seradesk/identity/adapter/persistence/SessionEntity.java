package com.seradesk.identity.adapter.persistence;

import com.seradesk.identity.domain.Session;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "sessions", schema = "identity")
public class SessionEntity {

    @Id
    @Column(name = "id", length = 64)
    private String id;

    @Column(name = "tenant_id", nullable = false, length = 64)
    private String tenantId;

    @Column(name = "user_account_id", nullable = false, length = 64)
    private String userAccountId;

    @Column(name = "employee_id", nullable = false, length = 64)
    private String employeeId;

    @Column(name = "token_hash", nullable = false, length = 64)
    private String tokenHash;

    @Column(name = "status", nullable = false, length = 32)
    private String status;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected SessionEntity() {
        // JPA
    }

    static SessionEntity fromDomain(Session session) {
        SessionEntity entity = new SessionEntity();
        entity.id = session.id();
        entity.tenantId = session.tenantId();
        entity.userAccountId = session.userAccountId();
        entity.employeeId = session.employeeId();
        entity.tokenHash = session.tokenHash();
        entity.status = session.status();
        entity.expiresAt = session.expiresAt();
        entity.createdAt = session.createdAt();
        entity.updatedAt = session.updatedAt();
        return entity;
    }

    Session toDomain() {
        return new Session(id, tenantId, userAccountId, employeeId, tokenHash, status,
                expiresAt, createdAt, updatedAt);
    }
}
