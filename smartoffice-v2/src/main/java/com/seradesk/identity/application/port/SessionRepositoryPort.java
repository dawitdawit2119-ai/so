package com.seradesk.identity.application.port;

import com.seradesk.identity.domain.Session;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface SessionRepositoryPort {

    Session save(Session session);

    Optional<Session> findById(String tenantId, String id);

    /** Token lookup happens before tenant context is trusted, so it is global by hash. */
    Optional<Session> findByTokenHash(String tokenHash);

    List<Session> findActiveByEmployee(String tenantId, String employeeId);

    /** Revoke every active session of the given employees (privilege changes). */
    void revokeAllForEmployees(String tenantId, Collection<String> employeeIds);
}
