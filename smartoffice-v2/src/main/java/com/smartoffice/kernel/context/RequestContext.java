package com.smartoffice.kernel.context;

/**
 * Immutable per-request actor/tenant context, extracted once from HTTP headers
 * and propagated to services, outbox events, and RabbitMQ message headers.
 *
 * @param tenantId           the tenant this request operates in (never null once bound)
 * @param userId             authenticated user id, may be null for anonymous/public routes
 * @param employeePositionId the acting employee-position — the actor identity used by
 *                           Record/Workflow/DMS domains; may be null
 * @param unitId             the organizational unit the actor is operating as; may be null
 * @param correlationId      request correlation id (generated when absent)
 */
public record RequestContext(
        String tenantId,
        String userId,
        String employeePositionId,
        String unitId,
        String correlationId
) {

    public static final String HEADER_TENANT_ID = "x-tenant-id";
    public static final String HEADER_USER_ID = "x-user-id";
    public static final String HEADER_POSITION_ID = "x-current-position-id";
    public static final String HEADER_UNIT_ID = "x-current-unit-id";
    public static final String HEADER_CORRELATION_ID = "x-correlation-id";

    public RequestContext {
        if (tenantId == null || tenantId.isBlank()) {
            throw new IllegalArgumentException("RequestContext requires a non-blank tenantId");
        }
        if (correlationId == null || correlationId.isBlank()) {
            throw new IllegalArgumentException("RequestContext requires a non-blank correlationId");
        }
    }
}
