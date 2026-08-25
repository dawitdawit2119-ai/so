package com.smartoffice.kernel.error;

/** The request violates a business rule or is structurally invalid. Maps to HTTP 400. */
public class InvalidRequestException extends DomainException {

    public InvalidRequestException(String code, String message) {
        super(code, message);
    }
}
