package com.smartoffice.kernel.security;

import com.smartoffice.kernel.context.RequestContext;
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
 * the {@link TokenAuthenticator} SPI. It only establishes identity — which
 * routes require authentication is decided by the security chain rules.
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
            }
        }
        filterChain.doFilter(request, response);
    }
}
