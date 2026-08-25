package com.smartoffice.kernel.context;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.MDC;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.UUID;

/**
 * Binds the {@link RequestContext} from the tenant headers for the duration of
 * the request, mirrors it into the SLF4J MDC for structured logging, and echoes
 * the correlation id back to the caller.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
public class TenantContextFilter extends OncePerRequestFilter {

    static final String DEFAULT_TENANT = "tenant-default";

    private static final String MDC_CORRELATION_ID = "correlationId";
    private static final String MDC_TENANT_ID = "tenantId";
    private static final String MDC_USER_ID = "userId";

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String correlationId = headerOr(request, RequestContext.HEADER_CORRELATION_ID,
                UUID.randomUUID().toString().substring(0, 12));
        String tenantId = headerOr(request, RequestContext.HEADER_TENANT_ID, DEFAULT_TENANT);

        RequestContext context = new RequestContext(
                tenantId,
                headerOr(request, RequestContext.HEADER_USER_ID, null),
                headerOr(request, RequestContext.HEADER_POSITION_ID, null),
                headerOr(request, RequestContext.HEADER_UNIT_ID, null),
                correlationId);

        RequestContextHolder.bind(context);
        MDC.put(MDC_CORRELATION_ID, correlationId);
        MDC.put(MDC_TENANT_ID, tenantId);
        if (context.userId() != null) {
            MDC.put(MDC_USER_ID, context.userId());
        }
        response.setHeader(RequestContext.HEADER_CORRELATION_ID, correlationId);

        try {
            filterChain.doFilter(request, response);
        } finally {
            RequestContextHolder.clear();
            MDC.remove(MDC_CORRELATION_ID);
            MDC.remove(MDC_TENANT_ID);
            MDC.remove(MDC_USER_ID);
        }
    }

    private static String headerOr(HttpServletRequest request, String name, String fallback) {
        String value = request.getHeader(name);
        return (value == null || value.isBlank()) ? fallback : value;
    }
}
