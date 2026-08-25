package com.smartoffice.kernel.error;

/**
 * Base class for all business-rule failures. Framework-free so pure domain
 * code can throw it; the web layer maps each subclass to an HTTP status.
 *
 * The {@code code} is a stable machine-readable identifier (snake_case, e.g.
 * {@code can_not_delegate_to_self}) that frontends key their translations on —
 * it is part of the API contract and must remain backward-compatible.
 */
public abstract class DomainException extends RuntimeException {

    private final String code;

    protected DomainException(String code, String message) {
        super(message);
        this.code = code;
    }

    public String code() {
        return code;
    }
}
