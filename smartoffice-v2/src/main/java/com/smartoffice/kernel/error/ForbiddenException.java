package com.smartoffice.kernel.error;

/** The actor is authenticated but not allowed to perform this action. Maps to HTTP 403. */
public class ForbiddenException extends DomainException {

    public ForbiddenException(String code, String message) {
        super(code, message);
    }
}
