package com.seradesk.identity.application;

import com.seradesk.identity.application.port.PositionAssignmentRepositoryPort;
import com.seradesk.identity.application.port.PositionDelegationRepositoryPort;
import com.seradesk.identity.application.port.SessionRepositoryPort;
import com.seradesk.identity.domain.Session;
import com.seradesk.core.security.AuthenticatedActor;
import com.seradesk.core.security.TokenAuthenticator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;

/**
 * People's implementation of the core authentication SPI. Expired sessions are
 * materialized as EXPIRED on first touch (the legacy behavior), and when the
 * request carries an actor header the grant must belong to the session's
 * employee — a forged {@code x-current-position-id} fails authentication.
 */
@Service
public class SessionTokenAuthenticator implements TokenAuthenticator {

    private static final Logger log = LoggerFactory.getLogger(SessionTokenAuthenticator.class);

    private final SessionRepositoryPort sessions;
    private final PositionAssignmentRepositoryPort assignments;
    private final PositionDelegationRepositoryPort delegations;

    public SessionTokenAuthenticator(SessionRepositoryPort sessions,
                                     PositionAssignmentRepositoryPort assignments,
                                     PositionDelegationRepositoryPort delegations) {
        this.sessions = sessions;
        this.assignments = assignments;
        this.delegations = delegations;
    }

    @Override
    @Transactional
    public Optional<AuthenticatedActor> authenticate(String bearerToken, String actorId) {
        Session session = sessions.findByTokenHash(AuthService.sha256(bearerToken)).orElse(null);
        if (session == null) {
            return Optional.empty();
        }
        Instant now = Instant.now();
        if (session.isPastExpiry(now) && Session.STATUS_ACTIVE.equals(session.status())) {
            session.markExpired();
            sessions.save(session);
            return Optional.empty();
        }
        if (!session.isUsableAt(now)) {
            return Optional.empty();
        }
        if (actorId != null && !actorBelongsToEmployee(actorId, session.employeeId(), now)) {
            log.warn("Rejected actor header {} not belonging to employee {} [session={}]",
                    actorId, session.employeeId(), session.id());
            return Optional.empty();
        }
        return Optional.of(new AuthenticatedActor(
                session.id(), session.tenantId(), session.employeeId(), actorId));
    }

    private boolean actorBelongsToEmployee(String actorId, String employeeId, Instant now) {
        var assignment = assignments.findById(actorId)
                .filter(a -> a.employeeId().equals(employeeId) && a.isActive())
                .orElse(null);
        if (assignment != null) {
            // Legacy HasActiveDelegationGuard: while your position is delegated
            // out, you may not act on it yourself.
            boolean delegatedOut = delegations
                    .findByDelegatorAssignment(assignment.tenantId(), assignment.id()).stream()
                    .anyMatch(d -> d.isActiveAt(now));
            if (delegatedOut) {
                log.warn("Actor {} blocked: position is currently delegated out", actorId);
                return false;
            }
            return true;
        }
        return delegations.findById(actorId)
                .filter(d -> d.delegateEmployeeId().equals(employeeId) && d.isActiveAt(now))
                .isPresent();
    }
}
