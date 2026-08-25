package com.smartoffice.kernel.error;

/** The request conflicts with current state (duplicate, overlap, stale update). Maps to HTTP 409. */
public class ConflictException extends DomainException {

    public ConflictException(String code, String message) {
        super(code, message);
    }
}
