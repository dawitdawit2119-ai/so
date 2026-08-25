package com.seradesk.core.config;

import com.seradesk.core.security.SessionAuthFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/**
 * Every business endpoint requires a valid session token (resolved by
 * {@link SessionAuthFilter} through the People-implemented TokenAuthenticator).
 * Only authentication itself, API docs, health, and the websocket handshake
 * are public. Stateless: identity travels as a bearer token on each request.
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, SessionAuthFilter sessionAuthFilter)
            throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(handling ->
                        handling.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                .authorizeHttpRequests(auth -> auth
                        // Public complaint intake and anonymous tracking.
                        .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/v2/complaints")
                        .permitAll()
                        .requestMatchers("/api/v2/complaints/track/**").permitAll()
                        .requestMatchers(
                                "/api/v2/identity/auth/bootstrap",
                                "/api/v2/identity/auth/login",
                                "/api/v2/letters/verify/**",
                                "/actuator/health/**",
                                "/swagger-ui/**", "/swagger-ui.html", "/api-docs/**", "/v3/api-docs/**",
                                "/ws/**")
                        .permitAll()
                        .anyRequest().authenticated())
                .addFilterBefore(sessionAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /**
     * Browser clients (the Next.js frontend) call the API cross-origin.
     * Allowed origins come from configuration; the custom tenant/actor headers
     * must be explicitly allowed or preflights fail.
     */
    @Bean
    public org.springframework.web.cors.CorsConfigurationSource corsConfigurationSource() {
        var config = new org.springframework.web.cors.CorsConfiguration();
        config.setAllowedOriginPatterns(java.util.List.of(allowedOrigins.split(",")));
        config.setAllowedMethods(java.util.List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(java.util.List.of(
                "Authorization", "Content-Type",
                "x-tenant-id", "x-user-id", "x-current-position-id", "x-current-unit-id",
                "x-correlation-id"));
        config.setExposedHeaders(java.util.List.of("x-correlation-id"));
        var source = new org.springframework.web.cors.UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @org.springframework.beans.factory.annotation.Value(
            "${seradesk.cors.allowed-origins:http://localhost:3000}")
    private String allowedOrigins;
}
