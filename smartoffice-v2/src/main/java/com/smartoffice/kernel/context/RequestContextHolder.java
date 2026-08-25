package com.smartoffice.kernel.context;

import java.util.Optional;

/**
 * Thread-bound holder for the current {@link RequestContext}. Bound by
 * {@link TenantContextFilter} for HTTP threads; background workers (outbox
 * relay, schedulers) bind it explicitly from persisted event metadata.
 */
public final class RequestContextHolder {

    private static final ThreadLocal<RequestContext> CURRENT = new ThreadLocal<>();

    private RequestContextHolder() {
    }

    public static void bind(RequestContext context) {
        CURRENT.set(context);
    }

    public static void clear() {
        CURRENT.remove();
    }

    public static Optional<RequestContext> current() {
        return Optional.ofNullable(CURRENT.get());
    }

    /**
     * The bound context, failing fast when a code path that requires tenant
     * scoping runs without one — a bug, never something to default silently.
     */
    public static RequestContext required() {
        RequestContext context = CURRENT.get();
        if (context == null) {
            throw new IllegalStateException(
                    "No RequestContext bound to the current thread. "
                            + "HTTP requests bind it via TenantContextFilter; background work must bind explicitly.");
        }
        return context;
    }
}
