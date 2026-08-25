package com.smartoffice.kernel.security;

import java.util.Optional;

/**
 * Kernel SPI for request authentication. The kernel defines the contract and
 * the IAM context implements it (dependency inversion) — the kernel never
 * depends on a bounded context.
 */
public interface TokenAuthenticator {

    /**
     * Validates a bearer token and, when {@code actorId} is present, that the
     * actor grant belongs to the session's employee — so nobody can act as a
     * position they don't hold by forging a header.
     *
     * @return the authenticated identity, or empty when the token is invalid,
     *         expired, revoked, or the actor doesn't belong to the employee
     */
    Optional<AuthenticatedActor> authenticate(String bearerToken, String actorId);
}
