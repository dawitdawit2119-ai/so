package com.smartoffice.kernel.error;

/** A referenced aggregate/resource does not exist in the caller's tenant. Maps to HTTP 404. */
public class NotFoundException extends DomainException {

    public NotFoundException(String code, String message) {
        super(code, message);
    }

    public static NotFoundException of(String resource, String id) {
        return new NotFoundException(resource + "_not_found", resource + " with id '" + id + "' was not found");
    }
}
