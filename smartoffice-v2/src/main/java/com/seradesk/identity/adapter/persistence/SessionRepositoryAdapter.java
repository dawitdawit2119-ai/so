package com.seradesk.identity.adapter.persistence;

import com.seradesk.identity.application.port.SessionRepositoryPort;
import com.seradesk.identity.domain.Session;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Component
class SessionRepositoryAdapter implements SessionRepositoryPort {

    private final SessionJpaRepository repository;

    SessionRepositoryAdapter(SessionJpaRepository repository) {
        this.repository = repository;
    }

    @Override
    public Session save(Session session) {
        return repository.save(SessionEntity.fromDomain(session)).toDomain();
    }

    @Override
    public Optional<Session> findById(String tenantId, String id) {
        return repository.findByTenantIdAndId(tenantId, id).map(SessionEntity::toDomain);
    }

    @Override
    public Optional<Session> findByTokenHash(String tokenHash) {
        return repository.findByTokenHash(tokenHash).map(SessionEntity::toDomain);
    }

    @Override
    public List<Session> findActiveByEmployee(String tenantId, String employeeId) {
        return repository.findByTenantIdAndEmployeeIdAndStatus(tenantId, employeeId, Session.STATUS_ACTIVE)
                .stream().map(SessionEntity::toDomain).toList();
    }

    @Override
    public void revokeAllForEmployees(String tenantId, Collection<String> employeeIds) {
        if (!employeeIds.isEmpty()) {
            repository.revokeAllForEmployees(tenantId, employeeIds);
        }
    }
}
