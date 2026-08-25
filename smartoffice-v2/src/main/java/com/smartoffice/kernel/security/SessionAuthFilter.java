package com.smartoffice.kernel.security;

import com.smartoffice.kernel.context.RequestContext;
import com.smartoffice.kernel.context.RequestContextHolder;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

/**
 * Resolves the Authorization bearer token into an authenticated principal via
 * the {@link TokenAuthenticator} SPI. On success it REBINDS the request
 * context with the session-derived identity, so downstream code sees the
 * authenticated employee — never the spoofable {@code x-user-id} header.
 * Which routes require authentication is decided by the security chain rules.
 */
@Component
public class SessionAuthFilter extends OncePerRequestFilter {

    private final ObjectProvider<TokenAuthenticator> authenticatorProvider;

    public SessionAuthFilter(ObjectProvider<TokenAuthenticator> authenticatorProvider) {
        this.authenticatorProvider = authenticatorProvider;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        TokenAuthenticator authenticator = authenticatorProvider.getIfAvailable();
        if (header != null && header.startsWith("Bearer ") && authenticator != null) {
            String token = header.substring("Bearer ".length()).trim();
            String actorId = request.getHeader(RequestContext.HEADER_POSITION_ID);
            Optional<AuthenticatedActor> actor = authenticator.authenticate(token, actorId);
            if (actor.isPresent()) {
                var authentication = new UsernamePasswordAuthenticationToken(
                        actor.get(), null, List.of(new SimpleGrantedAuthority("ROLE_USER")));
                SecurityContextHolder.getContext().setAuthentication(authentication);

                RequestContext bound = RequestContextHolder.current().orElse(null);
                RequestContextHolder.bind(new RequestContext(
                        actor.get().tenantId(),
                        actor.get().employeeId(),
                        actor.get().actorId(),
                        bound == null ? null : bound.unitId(),
                        bound == null ? "auth-" + actor.get().sessionId() : bound.correlationId()));
            }
        }
        filterChain.doFilter(request, response);
    }
}
