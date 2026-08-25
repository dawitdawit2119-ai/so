package com.smartoffice.kernel.config;

import com.smartoffice.kernel.error.ConflictException;
import com.smartoffice.kernel.error.DomainException;
import com.smartoffice.kernel.error.ForbiddenException;
import com.smartoffice.kernel.error.InvalidRequestException;
import com.smartoffice.kernel.error.NotFoundException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Maps the kernel error hierarchy to RFC-7807 problem responses. Business
 * failures carry their stable {@code code}; unexpected exceptions are logged in
 * full but never leak internals to the client.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(NotFoundException.class)
    public ProblemDetail handleNotFound(NotFoundException ex) {
        return domainProblem(HttpStatus.NOT_FOUND, ex);
    }

    @ExceptionHandler(InvalidRequestException.class)
    public ProblemDetail handleInvalid(InvalidRequestException ex) {
        return domainProblem(HttpStatus.BAD_REQUEST, ex);
    }

    @ExceptionHandler(ConflictException.class)
    public ProblemDetail handleConflict(ConflictException ex) {
        return domainProblem(HttpStatus.CONFLICT, ex);
    }

    @ExceptionHandler(ForbiddenException.class)
    public ProblemDetail handleForbidden(ForbiddenException ex) {
        return domainProblem(HttpStatus.FORBIDDEN, ex);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleBeanValidation(MethodArgumentNotValidException ex) {
        ProblemDetail problem = base(HttpStatus.BAD_REQUEST, "Request validation failed");
        problem.setProperty("code", "validation_failed");
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(fe -> fieldErrors.putIfAbsent(fe.getField(), fe.getDefaultMessage()));
        problem.setProperty("fieldErrors", fieldErrors);
        return problem;
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ProblemDetail handleNoResource(NoResourceFoundException ex) {
        ProblemDetail problem = base(HttpStatus.NOT_FOUND, "No endpoint " + ex.getResourcePath());
        problem.setProperty("code", "endpoint_not_found");
        return problem;
    }

    @ExceptionHandler(Exception.class)
    public ProblemDetail handleUnexpected(Exception ex) {
        log.error("Unhandled exception [correlationId={}]", MDC.get("correlationId"), ex);
        ProblemDetail problem = base(HttpStatus.INTERNAL_SERVER_ERROR,
                "An unexpected error occurred. Reference the correlationId when reporting.");
        problem.setProperty("code", "internal_error");
        return problem;
    }

    private ProblemDetail domainProblem(HttpStatus status, DomainException ex) {
        ProblemDetail problem = base(status, ex.getMessage());
        problem.setProperty("code", ex.code());
        return problem;
    }

    private ProblemDetail base(HttpStatus status, String detail) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setProperty("correlationId", MDC.get("correlationId"));
        problem.setProperty("timestamp", Instant.now().toString());
        return problem;
    }
}
